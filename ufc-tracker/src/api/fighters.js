import supabase from "./supabaseClient";

// Search Fighters
export async function searchFighters(query) {
  const { data, error } = await supabase
    .from("fighters")
    .select("*")
    .ilike("name", `%${query}%`)
    .limit(10);

  if (error) {
    console.error("Supabase error:", error);
    return [];
  }
  return data;
}

// Set a fighter's level: "favorite", "interested", or null to remove.
// The latest selection replaces whatever was saved, leaving at most one row.
export async function setFavoriteStatus({ fighterName, fighter_id, group, priority }) {
  const table = () => supabase.from("user_favorites");

  const { data: rows, error: readError } = await table()
    .select("id, priority")
    .eq("fighter_id", fighter_id)
    .eq("user", group);
  if (readError) throw readError;

  const keep = priority ? rows[0] : undefined;

  if (priority && !keep) {
    const { error } = await table().insert([
      {
        fighter: fighterName,
        fighter_id,
        user: group,
        priority,
        added_at: new Date().toISOString(),
      },
    ]);
    if (error) throw error;
  } else if (keep && keep.priority !== priority) {
    const { error } = await table().update({ priority }).eq("id", keep.id);
    if (error) throw error;
  }

  const extraIds = rows.filter((row) => row !== keep).map((row) => row.id);
  if (extraIds.length) {
    const { error } = await table().delete().in("id", extraIds);
    if (error) throw error;
  }
}

// { fighter_id: "favorite" | "interested" } for one user
export async function getFavoriteStatuses(group) {
  const { data, error } = await supabase
    .from("user_favorites")
    .select("fighter_id, priority")
    .eq("user", group);
  if (error) throw error;

  return data.reduce((statuses, row) => {
    if (statuses[row.fighter_id] !== "favorite") statuses[row.fighter_id] = row.priority;
    return statuses;
  }, {});
}

// Get User Favorites
export async function getUserFavorites({ group, priority }) {
  // First get user favorites
  const { data: favorites, error: favError } = await supabase
    .from("user_favorites")
    .select("*")
    .eq("user", group)
    .eq("priority", priority)
    .order("added_at", { ascending: false });

  if (favError) {
    console.error("Error fetching favorites:", favError);
    return [];
  }

  // Then get fighter details for each favorite
  const enrichedFavorites = [];
  for (const fav of favorites) {
    const { data: fighter, error: fighterError } = await supabase
      .from("fighters")
      .select("*")
      .eq("id", fav.fighter_id)
      .single();

    if (!fighterError && fighter) {
      enrichedFavorites.push({
        ...fav,
        fighterInfo: fighter,
        // Favorites.js expects fav.users.map(...)
        // Single-user mode: always provide Jared as the only "user preference"
        users: [
          {
            user: group,
            priority: fav.priority,
            id: fav.id
          }
        ]
      });
    } else {
      // Include favorite even if fighter data missing
      enrichedFavorites.push({
        ...fav,
        // Even if fighterInfo is missing, Favorites.js still needs users[]
        users: [
          {
            user: group,
            priority: fav.priority,
            id: fav.id
          }
        ]
      });
    }
  }

  return enrichedFavorites;
}

// Get all favorites for a user (for upcoming fights)
export async function getAllFavoritesForUser(user) {
  const { data, error } = await supabase
    .from("user_favorites")
    .select("fighter")
    .eq("user", user)
    .eq("priority", "favorite");
  if (error) {
    console.error("Error fetching favorites:", error);
    return [];
  }
  return data.map((row) => row.fighter);
}

// Get upcoming fights for user's favorite fighters (needs events structure)
export async function getUpcomingFightsForFighters(fighterNames) {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .gte("date", new Date().toISOString().slice(0, 10));
  if (error) {
    console.error("Error fetching events:", error);
    return [];
  }
  return data.filter(event =>
    event.fighters &&
    fighterNames.some(name =>
      event.fighters.toLowerCase().includes(name.toLowerCase())
    )
  );
}
