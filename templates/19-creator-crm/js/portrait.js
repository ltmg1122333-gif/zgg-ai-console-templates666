function portrait(index, transparent = false) {
  const palettes = [
      ["#dcbd9c", "#795542", "#382e2a", "#42514c"],
      ["#dbaf94", "#855145", "#27222a", "#88675e"],
      ["#c89d7e", "#754c3d", "#38383c", "#323c4b"],
      ["#e5bca6", "#976758", "#553b36", "#685766"],
    ],
    [skin, shade, hair, shirt] = palettes[index % 4],
    long = index % 3 === 1,
    glasses = index % 3 === 2;
  const back = transparent
    ? ""
    : '<rect width="240" height="270" fill="' +
      ["#bfc1a9", "#a2aeba", "#c5aaa5", "#afa4b8"][index % 4] +
      '"/><circle cx="179" cy="65" r="85" fill="#f6ebe0" opacity=".32"/><path d="M0 225L240 73v197H0z" fill="#3e4c49" opacity=".12"/>';
  return (
    '<svg viewBox="0 0 240 270" aria-hidden="true">' +
    back +
    '<g transform="translate(' +
    (index % 2 ? 9 : -4) +
    ' 0)">' +
    (long
      ? '<path d="M64 154q-12-105 47-112 73-13 68 133l-44 26z" fill="' +
        hair +
        '"/>'
      : "") +
    '<path d="M9 272q3-65 47-85l37-17h52l38 18q33 22 49 84z" fill="' +
    shirt +
    '"/><path d="M93 153l-3 24 30 29 27-34-10-33z" fill="' +
    shade +
    '"/><path d="M71 93q2-45 46-47 50-4 55 49l-6 35-14 20-24 17-18-2-28-20-12-30z" fill="' +
    skin +
    '"/><path d="M74 95q-17-54 26-61 35-22 60 9 24 15 13 57l-9-2-5-29q-24 8-49-4-4 16-32 20v16z" fill="' +
    hair +
    '"/><path d="m80 111 6 24 20 18 23 8 24-17-11 17-19 8-23-8-21-23z" fill="' +
    shade +
    '" opacity=".7"/><g fill="none" stroke="' +
    hair +
    '" stroke-width="3" stroke-linecap="round"><path d="m91 100 14-3m29-1 13 2m-35 35q8 4 16-1"/><path d="m119 103-4 17 8 2" opacity=".45"/></g>' +
    (glasses
      ? '<g fill="none" stroke="#23252b" stroke-width="3"><rect x="83" y="92" width="30" height="19" rx="7"/><rect x="126" y="90" width="30" height="19" rx="7"/><path d="M113 98h13"/></g>'
      : "") +
    '<path d="m54 190 35-16 31 33-19 15zM147 173l33 16-37 33-23-15z" fill="#eee1cc" opacity=".35"/><path d="m48 221 10 48m117-56-9 56" stroke="#181b20" opacity=".3" stroke-width="4"/></g></svg>'
  );
}
