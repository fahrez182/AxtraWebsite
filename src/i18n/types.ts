export const LANGS = ['id', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export const SECTION_IDS = ['path', 'proof', 'dsp', 'more', 'lab'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export type TimeKey = 'pagi' | 'siang' | 'sore' | 'malam';

export interface SpecItem {
  icon: string;
  name: string;
  body: string;
  tag: string;
  kind: '' | 'acc' | 'plate';
}

export interface PillarItem {
  id: SectionId;
  k: string;
  h: string;
  fig: string;
  p: string;
  proof: string;
}

export interface RoadItem {
  state: '' | 'done' | 'now';
  icon: string;
  name: string;
  body: string;
  when: string;
}

export interface PathDemoState {
  accent: string;
  rest: string;
  label: string;
}

export interface SpecCase {
  short: string;
  fmt: string;
  verdict: string;
  plate: string;
  reason: string;
}

export interface LicenseComponentRow {
  name: string;
  version: string;
  license: string;
  author: string;
  purpose: string;
  url: string;
}

export interface LocaleData {
  lang: Lang;
  meta: {
    title: string;
    desc: string;
    og: string;
    privacyTitle: string;
    privacyDesc: string;
    termsTitle: string;
    termsDesc: string;
    contactTitle: string;
    contactDesc: string;
    licensesTitle: string;
    licensesDesc: string;
    developersTitle: string;
    developersDesc: string;
    pluginsTitle: string;
    pluginsDesc: string;
    notFoundTitle: string;
    notFoundDesc: string;
  };
  common: {
    soon: string;
    heroLine1: string;
    heroLine2: string;
    body: string;
    timesLabel: string;
    times: Record<TimeKey, string>;
    timesHint: string;
    gist: string;
    chapNav: string;
    nav: { id: SectionId; label: string }[];
    privacy: string;
    terms: string;
    contact: string;
    licenses: string;
    developers: string;
    dev: string;
    plugins: string;
    footerNote: string;
    footerExplore: string;
    footerLegal: string;
    backHome: string;
    webBy: string;
    langLabel: string;
    lyricsCreditName: string;
    lyricsCreditRest: string;
  };
  release: {
    kicker: string;
    heading: string;
    downloadApk: string;
    playStore: string;
    viewReleases: string;
    allReleases: string;
    followReleases: string;
    prereleaseBadge: string;
    latestBadge: string;
    publishedPrefix: string;
    packagesLabel: string;
    notesLabel: string;
    noReleaseTitle: string;
    noReleaseBody: string;
    downloadsUnit: string;
    interactiveHint: string;
    otherVersions: string;
    previousVersions: string;
    noOlderVersions: string;
    viewOnGithub: string;
    officialBadge: string;
    comingSoonBadge: string;
  };
  pillars: PillarItem[];
  path: {
    k: string;
    h: string;
    p: string;
    lead: {
      h: string;
      p: string;
      measured: string;
      read: string;
      now: string;
      nodes: string[];
      modes: string[];
    };
    specs: SpecItem[];
  };
  proof: {
    k: string;
    h: string;
    p: string;
    steps: string[];
    bits: string;
    specs: SpecItem[];
  };
  dsp: {
    k: string;
    h: string;
    p: string;
    lead: {
      h: string;
      p: string;
      center: string;
      crossfeed: string;
      levels: string[];
      legendOriginal: string;
      legendHeard: string;
    };
    specs: SpecItem[];
  };
  more: {
    k: string;
    h: string;
    p: string;
    lyrics: { h: string; items: string[] };
    library: { h: string; items: string[] };
    sky: { h: string; items: string[] };
  };
  lab: {
    k: string;
    h: string;
    p: string;
    road: RoadItem[];
  };
  demo: {
    path: PathDemoState[];
    queueWaitTitle: string;
    queueWaitSub: string;
    checking: string;
    moods: string[];
    spec: {
      working: string[];
      decimal: string;
      wall: string;
      fade: string;
      cases: SpecCase[];
    };
    stage: {
      below: string;
      notes: string[];
    };
    phone: {
      title: string;
      artist: string;
      lines: string[];
    };
  };
  privacy: {
    title: string;
    updated: string;
    intro: string;
    onDevice: {
      heading: string;
      p1: string;
      p2: string;
    };
    sentOut: {
      heading: string;
      colService: string;
      colData: string;
      colWhen: string;
      rows: { service: string; serviceNote: string; data: string; when: string }[];
      googleNoteBefore: string;
      googleLinkText: string;
      googleNoteAfter: string;
    };
    permissions: {
      heading: string;
      colPermission: string;
      colPurpose: string;
      rows: { name: string; purpose: string }[];
    };
    sections: { heading: string; body: string }[];
  };
  terms: {
    title: string;
    updated: string;
    intro: string;
    sections: { heading: string; body: string }[];
  };
  contact: {
    title: string;
    intro: string;
    topicLabel: string;
    topics: { key: string; label: string }[];
    emailLabel: string;
    emailHint: string;
    messageLabel: string;
    messageHint: string;
    send: string;
    sending: string;
    sent: string;
    failed: string;
    invalid: string;
  };
  licenses: {
    title: string;
    updated: string;
    intro: string;
    colComponent: string;
    colLicense: string;
    colPurpose: string;
    runtime: {
      heading: string;
      rows: LicenseComponentRow[];
    };
    tooling: {
      heading: string;
      rows: LicenseComponentRow[];
    };
    assets: {
      heading: string;
      rows: LicenseComponentRow[];
    };
    textsHeading: string;
    textsNote: string;
    rawOflLink: string;
  };
  developers: {
    title: string;
    updated: string;
    intro: string[];
    howHeading: string;
    how: string[];
    abilitiesHeading: string;
    colCan: string;
    colCannot: string;
    abilities: { can: string; cannot: string }[];
    abilitiesNote: string;
    startHeading: string;
    startDeps: string;
    startSource: string;
    startManifest: string;
    startTry: string;
    versionsHeading: string;
    versions: string[];
    limitsHeading: string;
    limits: { what: string; limit: string }[];
    licenseHeading: string;
    licenseBody: string;
    moreHeading: string;
    moreBody: string;
    docGuide: string;
    docReference: string;
    docTroubleshooting: string;
  };
  plugins: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    submitPlugin: string;
    sdkGuide: string;
    downloadApk: string;
    details: string;
    backToStore: string;
    noPluginsTitle: string;
    noPluginsBody: string;
    noSearchResults: string;
    noReleaseYet: string;
    byAuthor: string;
    minAxtra: string;
    packageLabel: string;
    schemeLabel: string;
    licenseLabel: string;
    repoLabel: string;
    starsUnit: string;
    downloadsUnit: string;
    latestRelease: string;
    releaseNotes: string;
    availableFiles: string;
    olderVersions: string;
    installHeading: string;
    installSteps: string[];
    syncedPrefix: string;
    sortLatest: string;
    sortPopular: string;
    sortName: string;
    clearFilters: string;
    aboutHeading: string;
    verifiedBadge: string;
    verifiedPublisher: string;
    sdkUnsupported: string;
    sdkOutdated: string;
    sdkDeprecated: string;
    sdkUnsupportedHint: string;
    sdkOutdatedHint: string;
    sdkDeprecatedHint: string;
    prevPage: string;
    nextPage: string;
    pagePrefix: string;
    ofConnector: string;
    loadingPlugins: string;
  };
  status: {
    notFoundKicker: string;
    notFoundTitle: string;
    notFoundBody: string;
    pathLabel: string;
    quickLinksLabel: string;
    errorKicker: string;
    errorTitle: string;
    errorBody: string;
    tryAgain: string;
    reportIssue: string;
    digestLabel: string;
    loadingLabel: string;
  };
}

export type LocaleBundle = Record<Lang, LocaleData>;
