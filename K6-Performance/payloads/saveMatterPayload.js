export function buildSaveMatterPayload(uniqShort, clientSysId) {

    return {
        matterName: `APIK6_${uniqShort}`,
        matterId: 1,
        statusSysID: -1089,
        notes: 'K6 Matter June 2026',
        inActionType: 'I',
        officeSysID: 10618,
        clientSysID: clientSysId,
        matterSysID: 0,
        inUserSysID: -1,
        companyId: 1,
    };
}