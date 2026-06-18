export function buildSaveClientPayload(uniq) {

    return {
        clientName: uniq.clientName,
        clientId: uniq.clientId,
        clientNotes: 'K6 Client June 2026',
        clientStatusSysId: -1089,
        inActionType: 'I',
        standardPartySysId: 1223800,
        clientSysId: 12323,
        standardPartyId: 'R234',
        closeAllMatters: false,
        warnNewMatter: false,
        inUSerSysId: -1,
        companyId: 1,
    };
}