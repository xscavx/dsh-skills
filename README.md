# dsh-skills

Skills for DeepSeek Harness (DSH).

## advanced-terminal

The DSH terminal workflow: bootstrap it out of the box (sidebar terminal in pwsh, agent read
access to the person's terminals, and the code-block **▶ Play button**), plus the Play-button
development flow (the `conversation.chat.markdown.fence` HOC slot, terminal targeting, icon
sizing, the headless-Chrome render harness).

Full instructions: [`advanced-terminal/SKILL.md`](advanced-terminal/SKILL.md).

### Install

Copy `advanced-terminal/` into the user skills root:

```
%USERPROFILE%\.dsh\skills\
```

The skill filesystem provider discovers it and it appears in the session skill catalog as
`advanced-terminal`.
