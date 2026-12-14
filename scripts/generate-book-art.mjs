import { mkdir, writeFile } from "node:fs/promises";
import { readFile } from "node:fs/promises";

const books = JSON.parse(await readFile(new URL("../src/lib/reading.json", import.meta.url), "utf8"));
const directory = new URL("../public/books/", import.meta.url);
await mkdir(directory, { recursive: true });

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
})[char]);

function artwork(book, index) {
  const primary = /^#[\da-f]{6}$/i.test(book.color) ? book.color : "#0F4C3A";
  const palettes = {
    cities: ["#84B6C5", "#E6AE72"],
    nature: ["#86A877", "#E7D59A"],
    life: ["#D07A54", "#F2CE91"],
    space: ["#556493", "#E6B86F"],
    mystery: ["#55506F", "#D1B788"],
    fiction: ["#9D654F", "#F0C876"]
  };
  const [sky, light] = palettes[book.topic] || palettes.life;
  const shift = (index * 37) % 120;
  let scene = "";
  if (book.topic === "nature") {
    scene = `<path d="M0 408 106 250l74 99 97-174 203 259v206H0Z" fill="${light}"/><path d="m0 452 145-120 95 92 90-121 150 136v181H0Z" fill="#365F50"/><path d="M${65+shift%190} 640V390m0 60-47-52m47 86 55-62m${125+shift%130} 218V430m0 38-42-42m42 78 47-49" fill="none" stroke="#193F38" stroke-width="20" stroke-linecap="round"/>`;
  } else if (book.topic === "cities") {
    scene = `<path d="M0 640V350h74v-83h92v134h56V210h108v106h56v-68h94v392Z" fill="${light}"/><path d="M0 490h85v-84h89v119h62V365h80v92h75V340h89v300H0Z" fill="#284C54"/><path d="M${90+shift%210} 640v-125h88v125m62 0V430h83v210m73 0V478h70v162" fill="#E8C994"/>`;
  } else if (book.topic === "space") {
    scene = `<circle cx="${292+shift%90}" cy="305" r="${102+shift%35}" fill="${light}"/><path d="M0 492q110-72 224 0t256 0v148H0Z" fill="#202C4A"/><path d="m${80+shift%190} 355 122-92 82 25 72 92-79 51-53-24-67 58-87-19-104-91Z" fill="none" stroke="#D8E5E5" stroke-width="13"/><g fill="#fff"><circle cx="68" cy="142" r="5"/><circle cx="188" cy="94" r="4"/><circle cx="411" cy="112" r="5"/><circle cx="392" cy="405" r="4"/></g>`;
  } else if (book.topic === "mystery") {
    scene = `<path d="M0 442 118 308l78 82 102-183 182 216v217H0Z" fill="${light}"/><path d="M106 640V348q0-104 134-104t134 104v292Z" fill="#272638"/><path d="M164 640V400q0-75 76-75t76 75v240Z" fill="${primary}"/><circle cx="275" cy="480" r="10" fill="${light}"/><path d="M0 560h480v80H0Z" fill="#171B2C"/>`;
  } else if (book.topic === "fiction") {
    scene = `<path d="M0 500 102 340l93 95 93-218 192 283v140H0Z" fill="${light}"/><path d="M80 640V365h74v-93h57v93h63V325h56v40h68v275Z" fill="#67445A"/><path d="M183 640V480q0-53 56-53t56 53v160Zm126 0V500q0-40 42-40t42 40v140Z" fill="${sky}"/>`;
  } else {
    scene = `<rect x="73" y="185" width="334" height="292" rx="8" fill="#F4D8A5"/><rect x="98" y="210" width="137" height="242" fill="${sky}"/><rect x="245" y="210" width="137" height="242" fill="${primary}"/><path d="M0 500q110-90 226 0t254 0v140H0Z" fill="${light}"/><path d="M0 563q135-62 247 0t233 0v77H0Z" fill="#315B4A"/><circle cx="340" cy="130" r="56" fill="${light}"/>`;
  }
  const stars = Array.from({ length: 10 }, (_, n) => {
    const x = (n * 67 + shift * 3) % 480;
    const y = 40 + (n * 53 + shift) % 230;
    return `<circle cx="${x}" cy="${y}" r="${n%3===0?4:2}" fill="#FFF9E6" fill-opacity=".72"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 640" role="img" aria-label="${escape(book.title)}"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${primary}"/></linearGradient><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#101521" stop-opacity="0"/><stop offset="1" stop-color="#101521" stop-opacity=".58"/></linearGradient></defs><rect width="480" height="640" fill="url(#sky)"/>${stars}${scene}<rect y="430" width="480" height="210" fill="url(#shade)"/></svg>`;
}

for (const [index, book] of books.entries()) {
  await writeFile(new URL(`${encodeURIComponent(book.cover)}.svg`, directory), artwork(book, index));
}
await writeFile(new URL("fallback.svg", directory), artwork({ color: "#0F4C3A", topic: "life", title: "Westword" }, 0));
await writeFile(new URL("../public/hero.svg", import.meta.url), artwork({ color: "#0F4C3A", topic: "cities", title: "Westword" }, 7));
await writeFile(new URL("../public/night.svg", import.meta.url), artwork({ color: "#253051", topic: "space", title: "Westword" }, 19));
