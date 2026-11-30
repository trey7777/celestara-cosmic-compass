# CELESTARA judge access and submission checklist

Deadline supplied by the organiser: **December 4, 2026 at 2:00 pm Pacific Standard Time** (22:00 UTC; December 5 at 00:00 UTC+2).

This document is preparation for the submission form. It does not update Devpost, publish an app, change GitHub visibility or prove Kiro usage.

## Application field — suggested text

Application: https://celestara-cosmic-compass.lovable.app

No login or credentials are required for the current local-mode application. Allow GPS or enter manual coordinates on Live Sky; camera and motion sensors are optional. Character setup takes three steps, with birth information optional. Identity, progression and companion data save in the current browser only. No AI-generated conversation or shared multiplayer is connected; Intelligence uses labelled reference answers and real astronomy calculations.

Before submitting, publish the latest changes and open the application in a signed-out/private browser. Complete the walkthrough in the README, including creating an explorer, asking a reference question, reloading to verify the pet, and completing the Moon trial.

## Public GitHub field — owner action required

No public GitHub URL is verified in this checkout. The Lovable internal code-storage URL is **not** a valid substitute for a public GitHub repository.

1. In Lovable Project settings → Git, connect GitHub if it is not connected. Lovable creates a new private repository; this chat cannot connect it or change its visibility.
2. On GitHub, verify the repository has this source, `LICENSE`, `README.md` and the root `.kiro` evidence. Change visibility to **Public** after checking that no secrets or personal records are committed.
3. Ensure GitHub detects **MIT license** on the repository page. The root `LICENSE` is standard MIT text; if GitHub does not display it, verify the file exists in the default branch.
4. Test the repository URL signed out. Put that exact public GitHub URL into the **Devpost Submission Form**, not only an organiser message.

Do not use a GitLab/Bitbucket URL, a Lovable editor URL, a temporary shared preview link, or a private repository for the GitHub requirement.

## Kiro evidence — not yet supplied

The organiser explicitly requires real usage evidence in `/.kiro` at the project root. There is no such evidence currently available. Supply the actual specs, hooks and/or steering from work performed in Kiro. A directory created here by Lovable, empty files, or invented claims of Kiro usage would not establish that requirement.

When real files are supplied:

- Preserve their provenance and actual content, after checking for secrets or private data.
- Commit them under `.kiro/` at the root, not under `src/`, another project or a ZIP only.
- Check `git check-ignore .kiro .kiro/specs .kiro/hooks .kiro/steering`; none should be ignored. The current `.gitignore` has no `.kiro` exclusion.
- Make the genuine files visible on the public default branch and accurately describe the Kiro work in Devpost.

## Final eligibility checklist

- [ ] Latest functional app published and usable signed out.
- [ ] App URL and honest testing instructions entered in Devpost.
- [ ] Public GitHub repository URL entered in Devpost.
- [x] Standard open-source `LICENSE` added to source (MIT).
- [x] Setup, dependency, asset and feature-limit instructions added to source.
- [ ] GitHub displays the license at the repository top/About area.
- [ ] Genuine root `.kiro` evidence supplied, committed and not ignored.
- [ ] Devpost changes saved by the deadline; this conversation is not a submission.