import { type WarpCard } from "@/components/ui/warp-carousel";

/* ------------------------------------------------------------------ */
/* Elegant, luxury B-spline mesh palettes harmonized with premiergrowth:*/
/* Signature Periwinkle (#7d84ef), Silk Violet, Amethyst, and Slate  */
/* ------------------------------------------------------------------ */

const MESH_PERIWINKLE = [
  "#090a16", "#0d0f22", "#131636", "#1a1e4a", "#262b66", "#384091",
  "#0c0e20", "#111430", "#1b1f48", "#272c64", "#40499e", "#5f6ad1",
  "#0f1228", "#171b3e", "#24295d", "#363d88", "#515cb8", "#7d84ef",
  "#131634", "#1e2350", "#2f3674", "#4751a7", "#6875d9", "#949df5",
  "#161a3c", "#252b61", "#3b448f", "#5864c3", "#7d88e8", "#b0b8fc",
  "#191d44", "#2c3374", "#4651a5", "#6a76d8", "#939df4", "#c6cdfd",
  "#121535", "#202554", "#363d87", "#5560bf", "#7d84ef", "#d8dcff",
];

const MESH_SILK_VIOLET = [
  "#0c0b14", "#11101b", "#181526", "#211d33", "#2e2746", "#403560",
  "#0f0e19", "#151322", "#1e1a31", "#2b2444", "#3d325e", "#54467f",
  "#12101e", "#1b172c", "#27213e", "#372d57", "#4d3e78", "#6a57a1",
  "#151324", "#201b35", "#30284e", "#45386d", "#5f4c93", "#7d66be",
  "#19162a", "#262040", "#392f5c", "#524282", "#705ab0", "#937bd8",
  "#1d1931", "#2c254b", "#43376c", "#604d96", "#816ac3", "#a892ed",
  "#151225", "#221c38", "#352b55", "#4e3f7c", "#715cb3", "#c7b8fa",
];

const MESH_AMETHYST = [
  "#090714", "#0e0b1e", "#15102d", "#1f173f", "#2c2057", "#3c2a74",
  "#0c0919", "#130e27", "#1d153a", "#291d51", "#3b2971", "#503695",
  "#100c21", "#181232", "#241a4a", "#342467", "#4a338f", "#6444bf",
  "#130e27", "#1f1640", "#2f205c", "#422c7f", "#5c3cae", "#7b52de",
  "#17112f", "#261a4d", "#39266e", "#513699", "#6f48cb", "#9268f7",
  "#1a1435", "#2c1e57", "#432d7e", "#603fae", "#8157e3", "#b08efa",
  "#120d26", "#20163f", "#332262", "#4c328e", "#6f4bc5", "#cfbeff",
];

const MESH_ROSE_QUARTZ = [
  "#120d12", "#191218", "#221721", "#2e1e2c", "#3e273a", "#52324c",
  "#150f15", "#1e151e", "#291b28", "#382435", "#4a2d45", "#613859",
  "#191219", "#241924", "#322031", "#442940", "#5b3454", "#77426c",
  "#1e151e", "#2a1c2a", "#3c2539", "#51304b", "#6c3e62", "#8b4d7c",
  "#221722", "#311f30", "#452942", "#5e3656", "#7d466f", "#a0578c",
  "#271a27", "#382337", "#4e2f4a", "#6a3d62", "#8b4d7d", "#b5629c",
  "#1c131c", "#2a1c29", "#3d263a", "#56334f", "#77436b", "#d98fbe",
];

const MESH_SLATE_COBALT = [
  "#070b14", "#0a101e", "#0e162a", "#131f38", "#192b4a", "#223961",
  "#090e1a", "#0d1424", "#121d33", "#182744", "#21355a", "#2c4675",
  "#0c1220", "#11192e", "#17233f", "#203053", "#2a406c", "#38548c",
  "#0e1526", "#142037", "#1c2c4b", "#273b64", "#354e81", "#4665a3",
  "#11182c", "#18253f", "#223456", "#2f4672", "#3f5c94", "#5476bb",
  "#131c33", "#1c2b48", "#273b62", "#365183", "#496aa9", "#638ad3",
  "#0d1425", "#152037", "#1f2e4f", "#2e426e", "#415c96", "#8ab1ef",
];

const MESH_SAGE_MINERAL = [
  "#08100e", "#0c1714", "#11201b", "#172b24", "#1f392f", "#294a3c",
  "#0a1310", "#0e1a17", "#142520", "#1c322a", "#254237", "#315446",
  "#0c1613", "#12201c", "#182c25", "#213b31", "#2c4e40", "#3a6452",
  "#0e1915", "#152621", "#1e342b", "#284439", "#345849", "#44715d",
  "#111c18", "#192c26", "#233c32", "#304f42", "#3f6453", "#517f69",
  "#13201b", "#1c322b", "#27453a", "#36594a", "#48715c", "#5e9074",
  "#0e1714", "#15241e", "#1f342b", "#2c473a", "#3d604e", "#86bda1",
];

const MESH_ANTIQUE_BRASS = [
  "#120c08", "#18100b", "#20160e", "#2a1d12", "#372517", "#472f1c",
  "#150e09", "#1c130c", "#25190f", "#302013", "#3e2918", "#50331d",
  "#18100a", "#20150e", "#2a1c11", "#362415", "#452d19", "#58381e",
  "#1b120c", "#24180f", "#301f12", "#3e2716", "#4e301a", "#633c1f",
  "#1f140d", "#291b10", "#362213", "#452a17", "#58341a", "#70411e",
  "#22160e", "#2d1d11", "#3b2514", "#4c2e17", "#613919", "#7d471d",
  "#19100a", "#22160d", "#2f1d11", "#3f2514", "#553118", "#aa6f32",
];

const MESH_TWILIGHT_MAUVE = [
  "#0d0913", "#130d1b", "#1a1224", "#23182f", "#2e1e3c", "#3c254b",
  "#0f0b16", "#160f1f", "#1e1429", "#281a36", "#342044", "#432857",
  "#120c1a", "#191123", "#22172f", "#2d1c3d", "#3a234d", "#4b2b62",
  "#150e1d", "#1d1328", "#271935", "#331f45", "#412656", "#532f6e",
  "#170f20", "#21152c", "#2b1b3a", "#38214c", "#47285f", "#5c3279",
  "#1a1124", "#241731", "#301d40", "#3f2453", "#502b69", "#673587",
  "#140c1b", "#1e1227", "#2a1835", "#381f45", "#4c285d", "#8c56a8",
];

export const SERVICE_CARDS: WarpCard[] = [
  {
    title: "Web\nDevelopment",
    value: "100",
    unit: "%",
    footer: "Next.js 16, React 19 & Full-Stack Web",
    detail: "slider",
    labels: ["Concept", "Shipped"],
    numeral: ["#ffffff", "#c6cbff"],
    accent: "#8f96ff",
    glow: "#7d84ef",
    mesh: MESH_PERIWINKLE,
  },
  {
    title: "Software\nDevelopment",
    value: "24/7",
    footer: "Custom SaaS, APIs & Enterprise Systems",
    detail: "ring",
    numeral: ["#ffffff", "#fcedd6"],
    accent: "#c48842",
    glow: "#633c1f",
    mesh: MESH_ANTIQUE_BRASS,
  },
  {
    title: "Mobile App\nDevelopment",
    value: "60",
    unit: "fps",
    footer: "iOS, Android & Cross-Platform Apps",
    detail: "ring",
    numeral: ["#ffffff", "#e0d6ff"],
    accent: "#a790f5",
    glow: "#8b78d6",
    mesh: MESH_SILK_VIOLET,
  },
  {
    title: "AI &\nAutomation",
    value: "10",
    unit: "x",
    footer: "AI Agents, Python Bots & Workflows",
    detail: "cross",
    labels: ["Manual", "Auto", "Done"],
    numeral: ["#ffffff", "#e8dcff"],
    accent: "#a480ff",
    glow: "#6a4bc2",
    mesh: MESH_AMETHYST,
  },
  {
    title: "UI/UX &\nGraphic Design",
    value: "100",
    unit: "%",
    footer: "Brand Identity, Figma & Design Systems",
    detail: "wave",
    numeral: ["#ffffff", "#fce2ee"],
    accent: "#d48fad",
    glow: "#8c4d72",
    mesh: MESH_ROSE_QUARTZ,
  },
  {
    title: "SEO & Digital\nMarketing",
    value: "#1",
    footer: "Technical SEO, Schema & Growth Funnels",
    detail: "cross",
    labels: ["Audit", "Rank", "Scale"],
    numeral: ["#ffffff", "#dcf5ec"],
    accent: "#5e9074",
    glow: "#2d5444",
    mesh: MESH_SAGE_MINERAL,
  },
  {
    title: "Cloud &\nDevOps",
    value: "99.9",
    unit: "%",
    footer: "Docker, CI/CD, AWS & Edge Hosting",
    detail: "slider",
    labels: ["Build", "Live"],
    numeral: ["#ffffff", "#dbe8ff"],
    accent: "#638ad3",
    glow: "#3d5c99",
    mesh: MESH_SLATE_COBALT,
  },
  {
    title: "Maintenance\n& Support",
    value: "24",
    unit: "h",
    footer: "Audits, Rapid Fixes & Security Hardening",
    detail: "wave",
    numeral: ["#ffffff", "#f4e0ff"],
    accent: "#995fb8",
    glow: "#532f6e",
    mesh: MESH_TWILIGHT_MAUVE,
  },
];
