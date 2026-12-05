/* Pure guide logic, shared by the browser (window.AlleyLib) and Node tests (module.exports). */
(function (root, factory) {
  const lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.AlleyLib = Object.assign(root.AlleyLib || {}, lib);
})(this, function () {
  'use strict';

  // Sprite rows 9 and 10 hold 16 frames of the head turning a full circle:
  // r9c0 looks up, then clockwise (right ≈ r9c4, down ≈ r10c0, left ≈ r10c4).
  // dx, dy: pointer minus face centre in px. Returns null when the pointer is on the face.
  function headFrame(dx, dy, faceRadius) {
    if (Math.hypot(dx, dy) < faceRadius) return null;
    const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const i = Math.round(angle / 22.5) % 16;
    return [9 + Math.floor(i / 8), i % 8];
  }

  // Skills offered in the home-screen tray, in order. A project matches a skill
  // only when one of the aliases appears in its tags, card, or body (whole word).
  const SKILLS = [
    { name: 'Python', aliases: ['Python'] },
    { name: 'Java', aliases: ['Java'] },
    { name: 'SQL', aliases: ['SQL'] },
    { name: 'Django', aliases: ['Django'] },
    { name: 'REST APIs', aliases: ['REST APIs', 'REST API', 'REST endpoints'] },
    { name: 'Machine learning', aliases: ['Machine learning', 'neural network', 'transfer learning', 'CNNs'] },
    // Same grouping as the Skills page: "Data analysis — pandas · NumPy"
    { name: 'Data analysis', aliases: ['Data analysis', 'pandas', 'NumPy'] },
  ];

  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Word edges that also reject neighbours like "Script" (JavaScript) and "Postgre" (PostgreSQL).
  const aliasRe = (alias) => new RegExp(`(?<![\\w.+#-])${escapeRe(alias)}(?![\\w+#-])`, 'i');
  const projectText = (p) => [...(p.tags || []), p.card || '', ...(p.body || [])].join(' \n ');

  function uses(project, skillName) {
    const skill = SKILLS.find((s) => s.name === skillName) || { aliases: [skillName] };
    const text = projectText(project);
    return skill.aliases.some((a) => aliasRe(a).test(text));
  }

  // -> [{ group, label, slugs }] in GROUPS order, empty groups omitted
  function whereUsed(skillName, projects, groups) {
    return groups
      .map(([group, label]) => ({ group, label, slugs: projects.filter((p) => p.group === group && uses(p, skillName)).map((p) => p.slug) }))
      .filter((g) => g.slugs.length);
  }

  const traySkills = (projects, groups) => SKILLS.map((s) => s.name).filter((n) => whereUsed(n, projects, groups).length);

  // Screen-reader line for a skill's bubbles, e.g. "Java: 1 hackathon, 1 GitHub project"
  const NOUNS = { coop: 'co-op project', hackathon: 'hackathon', github: 'GitHub project', earlier: 'earlier project' };
  const usedSummary = (skillName, used) =>
    `${skillName}: ${used.map((g) => `${g.slugs.length} ${NOUNS[g.group] || 'project'}${g.slugs.length === 1 ? '' : 's'}`).join(', ')}`;

  return { headFrame, SKILLS, whereUsed, traySkills, usedSummary };
});
