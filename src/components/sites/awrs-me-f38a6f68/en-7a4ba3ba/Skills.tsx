"use client";

import { useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import type { IconType } from "react-icons";
import {
  SiC,
  SiCplusplus,
  SiCss,
  SiDjango,
  SiDocker,
  SiDotnet,
  SiFlutter,
  SiHtml5,
  SiOllama,
  SiPhp,
  SiPython,
  SiReact,
  SiSharp,
} from "react-icons/si";
import { FaJava } from "react-icons/fa6";

import { Reveal } from "./Reveal";
import { SectionEmpty } from "./SectionEmpty";

interface Skill {
  name: string;
  Icon: IconType;
  color: string;
  /** Lighter tint for dark mode, where some brand colours sink into the black. */
  darkColor?: string;
  /** Shown when the tile is clicked. Plain, first person, no jargon dump. */
  description: string;
}

const skills: Skill[] = [
  {
    name: "Python",
    Icon: SiPython,
    color: "#3776AB",
    description:
      "My go to language for scripting, automation and anything touching data or AI. If I need to get an idea working fast, it's usually in Python.",
  },
  {
    name: "C",
    Icon: SiC,
    color: "#5C6BC0",
    description:
      "Low level and close to the machine. Good for understanding what's really going on under the hood of the languages I use every day.",
  },
  {
    name: "C++",
    Icon: SiCplusplus,
    color: "#00599C",
    description:
      "Used for performance heavy work where I need control over memory and speed that higher level languages don't give me.",
  },
  {
    name: "C#",
    Icon: SiSharp,
    color: "#68217A",
    darkColor: "#A179DC",
    description:
      "My main language for building desktop and backend applications on the .NET stack, mostly in a professional setting.",
  },
  {
    name: "Java",
    Icon: FaJava,
    color: "#ED8B00",
    description:
      "Solid, verbose and everywhere. I've used it for coursework and backend projects where strict typing keeps things honest.",
  },
  {
    name: ".NET",
    Icon: SiDotnet,
    color: "#512BD4",
    darkColor: "#8B6CF0",
    description:
      "The framework I reach for when building C# applications, from small tools to full backend services.",
  },
  {
    name: "PHP",
    Icon: SiPhp,
    color: "#777BB4",
    description:
      "Not glamorous, but it still runs a huge chunk of the web. I've used it for server side work on older and newer projects alike.",
  },
  {
    name: "HTML",
    Icon: SiHtml5,
    color: "#E34F26",
    description:
      "The bones of every page I build. Nothing fancy, just the foundation everything else sits on.",
  },
  {
    name: "CSS",
    Icon: SiCss,
    color: "#1572B6",
    description:
      "How I make things look the way I want them to, from layout and spacing to the small animations scattered around this site.",
  },
  {
    name: "React",
    Icon: SiReact,
    color: "#149ECA",
    description:
      "My default for building interfaces. This portfolio itself is built with it, on top of Next.js.",
  },
  {
    name: "Flutter",
    Icon: SiFlutter,
    color: "#02569B",
    description:
      "For when a project needs to run on both Android and iOS without writing the app twice.",
  },
  {
    name: "Django",
    Icon: SiDjango,
    color: "#092E20",
    darkColor: "#44B78B",
    description:
      "My go to for Python backends that need a database, an admin panel and structure, without reinventing all of it myself.",
  },
  {
    name: "Docker",
    Icon: SiDocker,
    color: "#2496ED",
    description:
      "Keeps projects reproducible. If it runs in a container on my machine, it runs the same way anywhere else.",
  },
  {
    name: "Ollama",
    Icon: SiOllama,
    color: "#1a1a1a",
    darkColor: "#f0f0f0",
    description:
      "Lets me run language models locally for experiments and side projects, without sending everything to an external API.",
  },
];

interface SkillItemProps {
  skill: Skill;
  index: number;
  visible: boolean;
  expanded: boolean;
  onToggle: () => void;
}

function SkillItem({ skill, index, visible, expanded, onToggle }: SkillItemProps) {
  const { Icon, name, color, darkColor, description } = skill;
  const panelId = `skill-desc-${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;

  return (
    <button
      type="button"
      data-reveal="up"
      data-visible={visible ? "true" : undefined}
      aria-expanded={expanded}
      aria-controls={panelId}
      onClick={onToggle}
      className="flex flex-col items-center justify-start gap-3 py-6 px-3 rounded-2xl bg-[var(--awrs-card)] border border-[var(--awrs-border)] text-left transition-colors hover:border-[var(--awrs-primary)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--awrs-primary)]"
      style={{ transitionDelay: `${Math.min(index * 35, 700)}ms` }}
    >
      <div className="flex flex-col items-center gap-3">
        <Icon
          size={28}
          // The name is written right below, so the logo is decorative.
          aria-hidden="true"
          className="text-[var(--skill-color)] dark:text-[var(--skill-color-dark)]"
          style={
            {
              "--skill-color": color,
              "--skill-color-dark": darkColor ?? color,
            } as React.CSSProperties
          }
        />
        <span className="text-xs font-semibold text-[var(--awrs-text-secondary)] tracking-wide">
          {name}
        </span>
      </div>
      {/* grid-template-rows animates height without measuring the content.
          The padding lives on the overflow-hidden div, not the paragraph, so
          it clips away along with the text while collapsed instead of
          leaving a stray gap. */}
      <div
        id={panelId}
        className="grid w-full transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p className="pt-3 text-xs leading-relaxed text-[var(--awrs-text-tertiary)]">
            {description}
          </p>
        </div>
      </div>
    </button>
  );
}

export function Skills() {
  // One observer for the whole grid: the tiles stagger off a single trigger
  // rather than each firing on its own.
  const { ref: gridRef, visible } = useScrollReveal<HTMLDivElement>({ threshold: 0.1 });
  // Several tiles can be open at once, each independent of the others.
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <section id="skills" className="py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal>
          <h2 className="text-4xl md:text-5xl font-black">Skills</h2>
          <div className="w-10 h-1 bg-[var(--awrs-primary)] rounded-full mt-4" />
          <p className="mt-4 mb-10 text-sm text-[var(--awrs-text-tertiary)]">
            Tap a skill to see how I actually use it.
          </p>
        </Reveal>
        {skills.length === 0 ? (
          <SectionEmpty>No skills listed yet.</SectionEmpty>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4"
          >
            {skills.map((skill, index) => (
              <SkillItem
                key={skill.name + index}
                skill={skill}
                index={index}
                visible={visible}
                expanded={expanded.has(skill.name)}
                onToggle={() => toggle(skill.name)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
