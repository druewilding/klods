import { describe, expect, it } from "vitest";

import { avatar, chat, chatBubble, chatNote, typingDots } from "../src/index.js";

describe("chat", () => {
  it("is a list, in order, also for Safari", () => {
    expect(chat({ class: "mine" }, chatNote("Today")).toString()).toBe(
      '<ol role="list" class="klods-chat mine"><li class="klods-chat__note">Today</li></ol>'
    );
  });
});

describe("chatBubble", () => {
  it("is only a bubble, if that's all you need", () => {
    expect(chatBubble("Hello").toString()).toBe(
      '<li class="klods-chat__line"><div class="klods-chat__bubble">Hello</div></li>'
    );
  });

  it("tells screen readers which ones are yours, in your own words too", () => {
    const mine = chatBubble({ you: true }, "Hello").toString();
    expect(mine).toContain("klods-chat__line--you");
    expect(mine).toContain('<div class="klods-sr-only">You</div>');
    expect(chatBubble({ you: true, name: "Dig" }, "Hej").toString()).toContain('<div class="klods-sr-only">Dig</div>');
    expect(chatBubble({ you: true, nameHidden: false }, "Hello").toString()).toContain(
      '<div class="klods-chat__name">You</div>'
    );
  });

  it("shows other names, unless they're hidden", () => {
    expect(chatBubble({ name: "Ari" }, "Hello").toString()).toContain('<div class="klods-chat__name">Ari</div>');
    expect(chatBubble({ name: "Ari", nameHidden: true }, "Hello").toString()).toContain(
      '<div class="klods-sr-only">Ari</div>'
    );
  });

  it("puts the name first, then the picture, the words and the footer", () => {
    const html = chatBubble({ name: "Ari", avatar: avatar({ emoji: "🧶" }), footer: "9:02" }, "Hello").toString();
    const order = ["Ari", "🧶", "Hello", "9:02"].map((words) => html.indexOf(words));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("only hides a picture from screen readers when there's a name", () => {
    const picture = avatar({ name: "Ari Smith" });
    expect(chatBubble({ name: "Ari", avatar: picture }, "Hello").toString()).toContain(
      '<div class="klods-chat__avatar" aria-hidden="true">'
    );
    expect(chatBubble({ avatar: picture }, "Hello").toString()).toContain('<div class="klods-chat__avatar">');
  });

  it("can have a color, and takes other attributes", () => {
    const html = chatBubble({ color: 4, class: "mine", id: "first" }, "Hello").toString();
    expect(html).toContain('class="klods-chat__line klods-chat__line--tinted klods-chart-color-4 mine"');
    expect(html).toContain('id="first"');
  });
});

describe("typingDots", () => {
  it("says it in words, and hides the dots", () => {
    const html = typingDots().toString();
    expect(html).toContain('<span class="klods-sr-only">Typing…</span>');
    expect(html.match(/klods-typing-dots__dot" aria-hidden="true"/g)).toHaveLength(3);
    expect(typingDots({ label: "Ari is typing" }).toString()).toContain(">Ari is typing<");
  });
});
