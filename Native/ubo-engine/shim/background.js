// Stand-in for uBlock's background page state (`µb`), reduced to the settings
// the filtering engines read.
const µb = {
  hiddenSettings: { allowGenericProceduralFilters: false, filterAuthorMode: false,
                    debugIsolatedScriptlets: false, debugMainScriptlets: false },
  userSettings: { advancedUserEnabled: false, ignoreGenericCosmeticFilters: false,
                  parseAllABPHideFilters: true },
  systemSettings: { compiledMagic: 'brick-1' },
  canFilterResponseData: false,
  trustedSites: { getMatcher() { return { match() { return false; }, data: new Map() }; } },
  filteringContext: { duplicate() { return this; }, fromTabId() { return this; }, setRealm() { return this; },
                      setType() { return this; }, setURL() { return this; }, setDocOriginFromURL() { return this; },
                      setFilter() { return this; }, toLogger() {} },
};
export default µb;
