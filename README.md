<img src="terminal-pals/.claude-plugin/icon.png" width="128" alt="terminal-pals icon: a mint pet face made from a terminal prompt">

# terminal-pals

Brings your original April 2026 Claude Code buddy back beside the prompt, and lets you talk to it.

```text
    __           /\_/\       /^\  /^\      n______n       .----.
  <(· )___      ( ·   ·)    <  ·  ·  >    ( ·    · )     / ·  · \
   (  ._>       (  ω  )     (   ~~   )    (   oo   )     |      |
    `--´        (")_(")      `-vvvv-´      `------´      ~`~``~`~
```

This is an unofficial fan project. It is not made or endorsed by Anthropic. The original pet designs belong to Anthropic.

## It stays after the event

The official `/buddy` event ends on January 3, 2027 (UTC), and official buddies leave the prompt after that. This pet is a separate plugin, so it stays for as long as you keep it installed.

Until then, you can have both. They sit side by side, and the commands do not clash: `/buddy` is the official one, and `/pet` is this one.

## Install

Inside Claude Code (2.1.275 or later):

```text
/plugin install terminal-pals --marketplace devwriet/terminal-pals
```

Then run `/pet` to meet your pet. This plugin is code that runs with your permissions, so read it first if you like: it is all in `terminal-pals/hooks`.

## Language

English is the default. Choose English or 한국어 when you install the plugin, or change it later: type `/config` and pick a value for “Language / 언어”. You can also set it in one line:

```
/config terminal-pals.language=한국어
```

When you talk to your pet, it replies in the language you type. If it can’t tell, it uses your setting.

한국어로 쓰고 싶다면 설치할 때 한국어를 고르거나, 나중에 `/config`에서 “Language / 언어”를 한국어로 바꾸면 돼요.

## Your pet

Your pet is worked out from your Claude account id on your own computer, with the same rules the original used, so you should get the same species, rarity, eyes, hat and stats. The id is never stored, shown or sent by this mod. The original name and personality cannot be worked out again. They come back only if your Claude config still has them.

If the pet looks wrong, you may have installed Claude Code through npm back then. Try `/pet original npm`.

The pet appears in Claude Code's fullscreen terminal layout and in the desktop app's Code tab. In other terminal layouts it is a single line above the prompt.

## Clicking

- Left-click: pet it.
- Right-click with an empty prompt: start typing a message to it.

## Commands

| Command | What it does |
| --- | --- |
| `/pet` | Show your pet |
| `/pet say <message>` | Talk to it |
| `/pet pet`, `/pet trick` | Pet it, or see its special move |
| `/pet memory` | See what it remembers |
| `/pet forget <number>`, `/pet forget all` | Remove one fact, or all facts and chats |
| `/pet name <name>`, `/pet personality <text>` | Make it yours |
| `/pet choose <species> [rarity] [eye] [hat] [shiny]` | Pick a different pet |
| `/pet roll` | Get a random pet with the original odds. Use `/pet original` to bring your first pet back. |
| `/pet original [npm]` | Go back to your original pet |
| `/pet speed <2-10>` | The most seconds a page of a long reply stays up (default 5) |
| `/pet ai on`, `/pet ai off` | Occasional comments on Claude's answers (off by default) |
| `/pet mute`, `/pet unmute` | Hide or show it |
| `/pet help` | List every command |

## Known issues

- A card above the prompt, such as a progress box, can cover part of the speech bubble when your status line is short.
- If the official buddy talks at the same time, its bubble can cover the top of this pet's bubble.

## Privacy and usage

Memory is stored on this computer as plain text, separately for each species. Do not tell your pet passwords or other secrets.

Each message to your pet makes one small Haiku call on your own Claude account. It sends the pet's name, personality and stats, your message as you typed it, its facts and last 6 exchanges, days known, times petted, and the last 600 characters of Claude's answer. Optional AI comments send the pet's details, its facts and the answer excerpt. Secrets that Claude Code recognizes are masked in the excerpt.

## License

The code is MIT licensed; see [LICENSE](LICENSE). That license does not cover the original pet designs, which belong to Anthropic. Credits for the code and data this builds on are in [NOTICE](terminal-pals/NOTICE).
