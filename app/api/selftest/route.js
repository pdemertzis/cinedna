// Temporary, never merged: runs real picks through the real endpoint.
import { POST } from "@/app/api/recommend/route";
import { MOODS } from "@/lib/moods";
const SETS = [
  ["Before Sunrise", "Amélie", "Notting Hill"], ["Ocean's Eleven", "Catch Me If You Can", "Knives Out"],
  ["My Neighbor Totoro", "Paddington 2", "Inside Out"], ["Star Wars", "The Avengers", "Harry Potter and the Philosopher's Stone"],
  ["Taxi Driver", "Manchester by the Sea", "Parasite"], ["The Godfather", "Heat", "Schindler's List"],
  ["The Shining", "Hereditary", "Mulholland Drive"], ["Alien", "Blade Runner", "Dune"],
  ["Stalker", "Mulholland Drive", "The Double Life of Véronique"], ["The Seventh Seal", "The White Ribbon", "Winter Light"],
  ["Titanic", "Forrest Gump", "The Shawshank Redemption"], ["Dogtooth", "Eternity and a Day", "Z"],
  ["Barbie", "Mamma Mia!", "The Devil Wears Prada"], ["Pulp Fiction", "Fight Club", "The Dark Knight"],
  ["Playtime", "Modern Times", "The Grand Budapest Hotel"], ["The Lord of the Rings: The Return of the King", "Interstellar", "Gladiator"],
];
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export async function GET(request) {
  const lang = new URL(request.url).searchParams.get("lang") ?? "el";
  const out = [];
  for (let i = 0; i < SETS.length; i++) {
    const mood = MOODS[i % MOODS.length].id;
    const start = Date.now();
    const response = await POST(new Request("http://x/", { method: "POST", headers: { "x-forwarded-for": `s${i}` }, body: JSON.stringify({ films: SETS[i], mood, lang }) }));
    const r = await response.json();
    out.push([SETS[i].join(", "), mood, `${Date.now() - start}ms`, r.dnaKey, r.axes, (r.films ?? [r]).map((f) => `${f.kind}: ${f.title} (${f.year}, ${f.runtime}') | ${f.reason} | ${f.about}`)]);
  }
  return Response.json(out);
}
