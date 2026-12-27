---
title: "Nested `macro_rules!` in Rust"
description: "Bringing death and destruction to a land that once knew only peace"
tags: ["programming", "rust"]
published: 1798249933
mastodon: "https://social.treehouse.systems/@PolyWolf/117850108735567343"
bluesky: "at://did:plc:bmuca5i6atczdbccgzeqwcl4/app.bsky.feed.post/3n5jyssicv22c"
---

Just a quick one before the end of the year! I use this technique in a future post, but it's complex/self-contained enough to stand on its own.

Let's assume that, for whatever reason, we want to accomplish the following:

> Write a `macro_rules!` with a variable number of matching arms, using another `macro_rules!`

That is, we want

```rust
my_macro_outer!(A, B, C);
```

to expand into

```rust
macro_rules! my_macro_inner {
    ($v:vis A) => {
        #[derive(Debug)]
        $v struct A;
    };
    ($v:vis B) => {
        #[derive(Debug)]
        $v struct B;
    };
    ($v:vis C) => {
        #[derive(Debug)]
        $v struct C;
    };
}
```

ignoring for now why exactly we'd want something like this (that's the future post).

## Using Standard Techniques

Here's our first attempt at just splatting that second macro into the first:

```rust
macro_rules! my_macro_outer {
    ($($i:ident),*) => {
        macro_rules! my_macro_inner {
            $(($v:vis $i) => {
                #[derive(Debug)]
                $v struct $i;
            };)*
        }
    };
}
```

> EDIT: i knew i should have tested, but [arya dradjica](https://bal-e.org/) [informed me](https://tech.lgbt/@bal4e/117859057540335842) this sort of thing does actually work ([rust playground](https://play.rust-lang.org/?version=stable&mode=debug&edition=2024&gist=5e84fe7e4cb616b17968037846fe5cdc))!! Rust's `macro_rules!` _are_ magic and _do_ parse nested macros natively, so the rest of this post is moot. It's still potentially interesting, so I've left it up with this correction.

There's one problem: we don't know what's a substitution from the outer macro and what's a substitution from the inner macro!! In the line `$v inner $i;`, there's no syntax that says `$v` comes from the inner and `$i` comes from the outer.

Instead, we'd like some way to syntactically disambiguate "this is a variable from an outer macro" & "this is a variable in an inner macro". Unfortunately, Rust doesn't support this natively: anything that comes after a dollar sign MUST be an identifier corresponding to a variable to substitute. Once inside the outer macro, there is no way to "escape" a dollar sign to produce a dollar sign for the inner macro.

*VSauce sting plays* ...or is there?

## Dollar Sign Smuggling (get da moneyyyyy)

I cannot take credit for inventing this technique: that goes to lexi of <https://stackoverflow.com/a/78808630/>. However, I will take credit for re-explaining this technique.

Anyways, fortunately for us, `$` is a valid token, so it _can_ be captured by a macro:

```rust
macro_rules! print_tok {
    ($tok:tt) => {
        println!("{}", stringify!($tok));
    };
}

fn main() {
    print_tok!($);
}
```

So, all we need to do to escape a dollar sign inside a macro, is to capture a dollar sign so we have it in our context:

```rust
macro_rules! my_macro_outer{
    ($($i:ident),* $(,)?) => {
        my_macro_outer!($($i),* @dollar $); // the magic happens here
    };
    ($($i:ident),* @dollar $D:tt) => {
        macro_rules! my_macro_inner {
            $(($D v:vis $i) => {
                #[derive(Debug)]
                $D v struct $i;
            };)*
        }
    };
}
```

The crucial loophole to makes this magic work is, even inside the outer macro, `$` can be the final token inside a recursive macro call[^final-token]. (This is a convenience so the macro user doesn't have to bring their own `$`). Then, we can use it just like any other variable substitution. The line from earlier now looks like `$D v struct $i;`, and it's much more apparent that `$i` is a substitution from the outer macro, and `$D v` is a substitution from the inner macro (because `$D` gets expanded to `$` in the outer macro's pass).

That's really all there is to it!! Told ya it'd be short, until next time, merry christmas :3

[^final-token]: If it's _not_ the final token, we get some absolutely crazy error messages, as to be expected when working with `macro_rules!` perhaps...
