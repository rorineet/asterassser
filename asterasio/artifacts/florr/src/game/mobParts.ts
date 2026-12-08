export type MobPartRole =
  | "body"
  | "body2"
  | "body3"
  | "head"
  | "jaw"
  | "leg"
  | "wing"
  | "antennae"
  | "anntenae"
  | "missile"
  | "stinger"
  | "tale"
  | "body_pet" 
  | "body2_pet" 
  | "body3_pet"
;


const parts = (name: string, roles: MobPartRole[]) =>
  roles.map(role => `${name}_${role}.svg`);

// Array order is the exact back-to-front order for each mob. Do not replace
// this with one global role order: several supplied assets intentionally put
// body2/body3 or wing in front of the main body.
export const MOB_PARTS: Record<string, string[]> = {
  "ancient spider": parts("ancient spider", ["body", "leg"]),
  "ancient beetle": parts("ancient beetle", ["body", "jaw"]),
  "pharaoh beetle": parts("pharaoh beetle", ["body", "jaw"]),
  "ancient firefly": parts("ancient firefly", ["wing", "body"]),
  "mecha soldier ant": parts("mecha soldier ant", ["body", "wing", "body2", "jaw"]),
  "mecha worker ant": parts("mecha worker ant", ["body", "body2", "jaw"]),
  "mecha baby ant": parts("mecha baby ant", ["body", "jaw"]),
  // The supplied jaw artwork is named body2 for these two mobs.
  "mecha beetle": parts("mecha beetle", ["body", "body2"]),
  "mecha scorpion": parts("mecha scorpion", ["body", "jaw", "leg"]),
  "mecha hornet": parts("mecha hornet", ["body", "antennae", "missile"]),
  "mecha ladybug": parts("mecha ladybug", ["body", "antennae"]),
  "nazar beetle": parts("nazar beetle", ["body", "jaw"]),
  "magic firefly": parts("magic firefly", ["wing", "body"]),
  "hel wasp": parts("hel wasp", ["body", "jaw"]),
  "hel spider": parts("hel spider", ["body", "leg"]),
  wasp: parts("wasp", ["antennae", "body", "missile"]),
  roach: parts("roach", ["antennae", "body"]),
  fly: parts("fly", ["wing", "body"]),
  moth: parts("moth", ["anntenae", "wing", "body"]),
  rat: parts("rat", ["body", "tale"]),
  firefly: parts("firefly", ["wing", "body"]),
  // The supplied jaw artwork is named body2 for these two mobs.
  "termite overmind": parts("termite overmind", ["body", "body2"]),
  "soldier termite": parts("soldier termite", ["body", "wing", "body2", "jaw"]),
  "worker termite": parts("worker termite", ["body", "body2", "jaw"]),
  "baby termite": parts("baby termite", ["body", "jaw"]),
  mantis: parts("mantis", ["antennae", "body", "leg"]),
  leafbug: parts("leafbug", ["body", "antennae"]),
  "queen fire ant": parts("queen fire ant", ["body", "wing", "body2", "body3", "jaw"]),
  "worker fire ant": parts("worker fire ant", ["body", "jaw"]),
  "baby fire ant": parts("baby fire ant", ["body", "jaw"]),
  jellyfish: parts("jellyfish", ["leg", "body"]),
  crab: parts("crab", ["body", "jaw", "leg"]),
  "bumble bee": parts("bumble bee", ["body", "antennae"]),
  sandstorm: parts("sandstorm", ["body", "body_pet", "body2", "body2_pet", "body3", "body3_pet"]),
  "soldier fire ant": parts("soldier fire ant", ["body", "wing", "body2", "jaw"]),
  scorpion: parts("scorpion", ["body", "jaw", "leg"]),
  spider: parts("spider", ["antennae", "body", "leg"]),
  "shiny ladybug": parts("shiny ladybug", ["body", "antennae"]),
  "dark ladybug": parts("dark ladybug", ["body", "antennae"]),
  beetle: parts("beetle", ["body", "body_pet", "jaw"]),
  "queen ant": parts("queen ant", ["body", "wing", "body2", "body3", "jaw"]),
  "soldier ant": parts("soldier ant", ["body", "body_pet", "wing", "body2", "body2_pet", "jaw"]),
  "baby ant": parts("baby ant", ["body", "jaw"]),
  "ant egg": ["ant egg.svg"],
  "fire ant egg": ["fire ant egg.svg"],
  "termite egg": ["termite egg.svg"],
  hornet: parts("hornet", ["antennae", "body", "missile"]),
  bee: parts("bee", ["antennae", "body", "stinger"]),
  ladybug: parts("ladybug", ["body", "antennae"]),
  "water beetle": parts("water beetle", ["body", "jaw"]),
  "water bug": parts("water bug", ["body", "jaw"]),
  lobster: parts("lobster", ["antennae", "body", "body2", "leg"]),
  "hermit crab": parts("hermit crab", ["body", "leg"]),
  butterfly: parts("butterfly", ["antennae", "wing", "body"]),
  "stink bug": parts("stink bug", ["antennae", "body", "leg"]),
  antlion: parts("antlion", ["body", "jaw", "leg"]),
  // Centipede head is the mob body. The segment artwork is kept available
  // for future multi-segment rendering, but is not a second body layer.
  centipede: parts("centipede", ["head"]),
  "desert centipede": parts("desert centipede", ["head"]),
  "evil centipede": parts("evil centipede", ["head"]),
};