import { randomInt } from "node:crypto";

// Prints a random code for a new ID card's QR link (/verify/<code>); paste it into the card's `code`
// in src/content/id-cards.ts. Ten characters from an alphabet without 0/O, 1/I/L or U, so a code read
// aloud or typed by hand is not mistaken. Upper case keeps the QR code small.
const alphabet = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
console.log(Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join(""));
