export function buildSaveDocketPayload({
    triggerDateStr,
    docketGroupID
}) {

    return {
        CaseSysId: 23712710,
        crJurisdictionID: '$CA:LACEQA',
        keyCode: '$FA',
        DocketTitle: "Date of trial.",
        inDocumentNumber: null,
        TriggerDate: triggerDateStr,
        DateTypeSysId: null,
        inStatusSysID: 1,
        inPriority: 1,
        CaseLocSysId: 352,
        CompanyId: 1,
        inUserSysId: -1,
        isCustomCourtRuleSet: false,
        InActionType: 'I',
        inBarcode: '',
        DocketSysId: 0,
        keyCodeDescription:
            'Date of trial.',
        docketGroupID,
        purgeId: true,
        isTriggerEventOnly: false,
        isTriggerDateModified: false,
        isDocketFact: false,
        MilanaDefaultDocketCustomField1: '1',
        MilanaDefaultDocketCustomField2: '2',
        MilanaDefaultDocketCustomField3: null,
        MilanaDefaultDocketCustomField4: '4',
        MilanaDefaultDocketCustomField5: '181',
        MilanaDefaultDocketCustomField6: null,
        MilanaDefaultDocketCustomField7: '191',
        MilanaDefaultDocketCustomField8: '194',
        MilanaDefaultDocketCustomField9: '134,135',
        MilanaDefaultDocketCustomField10: '184,185',
        MilanaDefaultDocketCustomField11: '171,172',
        MilanaDefaultDocketCustomField12: '198,199'
    };
}