import { leadership, type TeamMember } from "@/content/team";

/**
 * The ID cards Hope4PKD has issued. Each card carries a QR code that opens /verify/<code>, and that page
 * is built from this list, so a card exists only if its record is here.
 *
 * Every record is supplied by the owner. Do not add a card, a holder or a date nobody supplied.
 *
 * - `id` is the number printed on the card and shown on the verification page. It never appears in
 *   the address, because the numbers run in sequence and could be guessed one after another.
 * - `code` is what the QR code carries: /verify/<code>. It is random, so nobody can list the
 *   cardholders by counting. Make a new one with `npm run id-code` (from client/); never derive it
 *   from the ID, a name or a date.
 * - Both are permanent once a card is printed: never reuse or change one.
 * - `holder` points at the person's record in content/team.ts, so the name, role and photograph on
 *   the verification page are the same ones /about shows.
 * - `status` is "active" or "withdrawn". When a card is lost or its holder leaves, set it to
 *   "withdrawn" and keep the record: a deleted record reads as "never issued", which is not the same
 *   answer. A withdrawn card's page shows no name or photograph.
 */
export type IdCard = {
  id: string;
  code: string;
  holder: TeamMember;
  status: "active" | "withdrawn";
};

/** Fails the build, not the page, if a card points at someone who has left the roster. */
function teamMember(name: string): TeamMember {
  const member = leadership.find((person) => person.name === name);
  if (!member) throw new Error(`content/id-cards.ts: no team member named "${name}" in content/team.ts`);
  return member;
}

export const idCards: readonly IdCard[] = [
  { id: "H4P-0001", code: "FPZ9498FMH", holder: teamMember("Onyekachi Nwakaihe"), status: "active" },
];

/** A scanned code is matched whatever its letter case; the canonical form is upper case. */
export const normaliseCardCode = (value: string) => value.trim().toUpperCase();

/** Looks a card up by the code in its QR link. The printed ID number deliberately finds nothing. */
export const findIdCard = (value: string) => idCards.find((card) => card.code === normaliseCardCode(value));
