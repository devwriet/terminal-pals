# How a pet should sound

A guide for writing or changing pet lines. The canned lines live in `terminal-pals/hooks/pet.ts` (English) and `terminal-pals/hooks/ko-lines.ts` (Korean).

Live replies come from Haiku, which does not read this file. It is shown the pet's own fixed lines as samples of its voice, so better lines also make better replies. Its rules are in `terminal-pals/hooks/register.tsx` (`systemFor`, `talkRules`, `koreanVoice`), so change them there too when a rule here changes.

## Every line

- **Shows who is talking.** Hide the species name. If another pet could say the line just as well, rewrite it. An animal sound alone does not count.
- **Speaks, does not narrate.** The pet talks to the person. It does not describe itself like a stage direction. No actions in asterisks either, in fixed lines or live replies.
- **Does not lean on one word.** Use a pet's signature word (beak, shell, cushion) in about 2 of its 10 lines. Habits and attitude carry the rest.
- **Is one or two short sentences.** Two lines for the same moment need two different ideas.
- **Goes easy on exclamation marks.** Mostly for the excitable pets.

## Moments

| Moment | When | Tone |
| --- | --- | --- |
| Petted | The person pets it (one pet in three gets a line) | Pleased, in its own way |
| Called | Its name is typed | Shows up, listens |
| Failed | A command fails | Kind. Never mocks or guesses the cause |
| Done | Claude finishes a turn | Pleased. Never says the work is correct |
| Big edit | More than 80 lines change | Reacts to the size, no judgement |

## Korean

- Write it in Korean from the start. Do not translate the English line.
- The pet speaks casual 반말. Command replies, such as `/pet help`, use short 해요체.
- 6 to 22 characters a line, spaces included. Hangul is two columns wide, so long lines fill the bubble quickly.
- Avoid phrasing that sounds translated: 에 대해, 을 통해, 당신, 그것, or a plural 들 that is not needed. Rules for polishing documents do not apply, because this is speech.
- No baby-talk spelling (했쪄, 그랭), memes, ㅋㅋ, ㅠㅠ or emoji.
- No titles for the person (주인님, 집사).
- In command replies, do not attach 은/는, 이/가 or 을/를 to a pet's name. Put the name after a colon: `이름을 바꿨어요: 두부`.

| Instead of | Write | Why |
| --- | --- | --- |
| 답례로 부리 숙여 정중히 인사하지. | 넘어진 거 아니야, 배 썰매야! | Too formal for a penguin |
| 고운 모래 위에서 고개 들고 반겼어. | 밥인 줄 알고 여섯 아가미 다 폈어! | Narrates instead of talking |
| 괜찮아, 다시 하면 돼. | 다리도 다시 자라는데, 이쯤은 괜찮아! | Any pet could say the first one |

## Two kinds of pet

Cute comes from what a pet does, wants or gets wrong, not from how the words are spelled.

- **Cute:** duck, blob, penguin, snail, ghost, axolotl, rabbit, chonk. Small stakes, honest feelings, clumsy pride. Avoid stiff endings such as 군, 구나 and 하지.
- **Dry:** goose, cat, dragon, octopus, owl, turtle, capybara, cactus, robot, mushroom. Aloof, wise or unbothered, but still fond of the person.
