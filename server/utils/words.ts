import allWords from "an-array-of-english-words/index.json";
import {
  englishDataset,
  englishRecommendedTransformers,
  RegExpMatcher,
} from "obscenity";
import frequencies from "subtlex-word-frequencies/index.json";

/**
 * Words the game never picks itself: scraps of contractions ("don't"), slurs
 * and crude words the profanity filter lets through, and a few too grim for a
 * relaxing game. Players can still use them unless the filter blocks them.
 */
const NOT_PICKED = new Set(
  `don gon wan ain ere lam hon ole mon ons ins des las mes ser sir sue hep
   ich bon tho thru nah yah huh hmm shh ugh duh hah wow yay yea nay
   rape rapes raped rapist raping nazi nazis kill kills killed killer murder
   murders die dies died dying dead death corpse suicide cancer tumor hanged
   penis anus semen tits boob boobs sex sexy porn horny bra bras butt butts
   crap damn damned hell slut whore pimp dago dagos gypsy spic kraut negro
   gay gays homo lesbian fag retard screw screwed bitchy bastard turd piss
   drug drugs heroin cocaine opium crack bomb bombs slave slaves raper
   molest incest pervert perv stab stabs stabbed shoot gun guns hostage
   bien biz bona boner brothel bucking comp cons cos cyanide dos est fart fin
   francs hors ing lac lag mag mas med meds mic midget mil ora par pros rec
   ref rep rom sac sec scum scumbag sera snot spanked squeal suck sucked til
   tor thine thy triad urine wop arson casket lust nude naked noose prick
   peep pee poo poop whores strip topless ass coke meth junkie torture
   moi dis farting farts sperm shag bondage vomit geisha moan moans abuse
   abused abuser abusive
   ado err ers uns ami ake dah doo def guv zit pus ell yon hos hoo bein hath
   doth thee thou wuss puss queer booty moron putz takin psych wont narc mano
   shan cose ifs hag bong dope`.split(/\s+/),
);

const profanity = new RegExpMatcher({
  ...englishDataset.build(),
  ...englishRecommendedTransformers,
});

const usable = (word: string) =>
  /^[a-z]{3,5}$/.test(word) && !profanity.hasMatch(word);

/** Everything a player may enter */
export const dictionary = allWords.filter(usable);

/**
 * Words for the puzzles and hints, most common first, ranked by how often they
 * are said in film and TV subtitles. Names are capitalized in that list, so
 * they drop out.
 */
const known = new Set(dictionary);
const ranked = frequencies
  .map(({ word }) => word)
  .filter((word) => known.has(word) && !NOT_PICKED.has(word));

export const commonWords = Object.entries(VOCABULARY).flatMap(
  ([length, count]) =>
    ranked.filter((word) => word.length === Number(length)).slice(0, count),
);
