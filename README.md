# Astra HTML Design Skill

**A practical UI/UX design and frontend development skill for AI coding agents.**

Astra HTML Design helps AI coding agents create modern, polished, accessible, and production-ready web interfaces using HTML, CSS, JavaScript, and popular frontend frameworks.

It focuses on intentional design decisions, consistent visual systems, responsive layouts, usability, and high-quality frontend implementation.

## Features

- **Modern UI/UX:** Create clean, professional, and visually distinctive interfaces.
- **Anti-AI-Slop:** Avoid generic AI-generated layouts, repetitive cards, unnecessary gradients, and predictable design patterns.
- **Responsive Design:** Build interfaces that work across desktop, tablet, and mobile devices.
- **Design Systems:** Maintain consistent typography, spacing, colors, components, and visual hierarchy.
- **Framework Awareness:** Respect the existing project's technology stack and conventions.
- **Screenshot Review:** Inspect rendered interfaces and identify visual issues.
- **Accessibility:** Follow practical accessibility and semantic HTML principles.
- **Performance:** Avoid unnecessary dependencies, excessive CSS, and inefficient frontend implementations.
- **Animations:** Use meaningful transitions and micro-interactions without compromising usability.
- **Code Quality:** Produce maintainable, reusable, and production-oriented frontend code.

## Supported Technologies

The skill can assist with projects using:

- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Tailwind CSS v3 / v4
- Vue.js
- React
- Laravel Blade
- Livewire
- Existing WordPress themes and frontend templates

The skill does not require a specific framework. It adapts to the technologies already used by the project.

## Installation

### Claude Code

**Global installation (recommended)**

Available across all your projects:

```bash
mkdir -p ~/.claude/skills

git clone https://github.com/Foxdim/astra-html-design-skill.git \
~/.claude/skills/astra-html-design
```

**Project-level installation**

Available only inside the current project:

```bash
mkdir -p .claude/skills

git clone https://github.com/Foxdim/astra-html-design-skill.git \
.claude/skills/astra-html-design
```

### Kilo Code and Other Agents

For agents that support the `.agents/skills` directory:

**Global installation**

```bash
mkdir -p ~/.agents/skills

git clone https://github.com/Foxdim/astra-html-design-skill.git \
~/.agents/skills/astra-html-design
```

**Project-level installation**

```bash
mkdir -p .agents/skills

git clone https://github.com/Foxdim/astra-html-design-skill.git \
.agents/skills/astra-html-design
```

> Note: Skill discovery paths vary between AI coding agents. Make sure your agent supports the selected directory. Claude Code uses `.claude/skills` for project skills and `~/.claude/skills` for personal skills.

## Updating

If you installed the skill using Git:

```bash
cd ~/.claude/skills/astra-html-design
git pull
```

For `.agents/skills` installations:

```bash
cd ~/.agents/skills/astra-html-design
git pull
```

For project-level installations, run the same command inside the project's skill directory.

## Verification

After installation, verify that the skill file exists:

```bash
ls -la ~/.claude/skills/astra-html-design/SKILL.md
```

Or:

```bash
ls -la ~/.agents/skills/astra-html-design/SKILL.md
```

Restart your AI coding agent if the skill does not appear automatically.

## Usage

Once installed, the AI agent can discover and use Astra HTML Design when relevant.

You can also explicitly request it:

```text
Use the Astra HTML Design skill to redesign this page.
```

```text
Review the current frontend and improve its visual quality,
responsive behavior, accessibility, and usability.
```

```text
Build a modern, professional landing page while respecting
the existing framework and project conventions.
```

## Design Philosophy

Astra HTML Design follows a few core principles:

1. **Intentional Design:** Every visual element should have a purpose.
2. **Visual Hierarchy:** Important information should be immediately recognizable.
3. **Consistency:** Components should follow a coherent design system.
4. **Usability First:** Beautiful interfaces must also be easy to use.
5. **Responsive by Default:** Mobile support is not an afterthought.
6. **No Unnecessary Complexity:** Prefer simple, maintainable solutions.
7. **Respect Existing Projects:** Improve the current architecture instead of unnecessarily replacing it.

## WordPress and Elementor

Astra HTML Design can help with frontend work in WordPress projects, including HTML, CSS, JavaScript, and existing theme customization.

However, it is not a dedicated Elementor development skill. Elementor-specific workflows, custom widgets, Theme Builder, Dynamic Tags, Loop Builder, and Elementor APIs may require additional documentation or specialized skills.

## License

MIT License.

## Repository

[Foxdim/astra-html-design-skill](https://github.com/Foxdim/astra-html-design-skill)

Developed and maintained by **FOXDIM**.
