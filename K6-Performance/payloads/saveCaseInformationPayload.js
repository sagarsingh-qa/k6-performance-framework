export function buildCaseInformationPayload(auto) {

    return {
        willDocketAndEventsUpdate: false,
        caseId: auto.caseId,
        caseExtention: null,
        clientSysId: auto.clientSysId,
        inMatterSysID: auto.inMatterSysID,
        caseLocationSysId: 352,
        divisionSysId: 0,
        caseSummaryNavigationUrl: null,
        crJurisdictionID: '$CA:LACEQA',
        inActionType: 'I',
        caseSysId: 0,
        isCustomCourtRuleSet: false,
        caseTitle: auto.caseTitle + ' k6',
        courtCaseNumber: null,
        jurisdiction: 0,
        docketingOfficeSysId: null,
        docketDirectEnabled: false,
        inStatusSysId: 1,
        inUserSysID: -1,
        companyId: 1,
        returnCode: 0,
        milanaDefaultCaseCustomField7: '89',
        milanaDefaultCaseCustomField5: null,
        milanaDefaultCaseCustomField1: 'CaseText',
    };
}