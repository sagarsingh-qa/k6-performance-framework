export function buildSaveEventsPayload({
    docketSysId,
    event1Date,
    event2Date,
    today
}) {

    return {
        Events: [
            {
                EventSysId: 0,
                EventId: 2,
                Priority: 1,
                LocationSysId: 352,
                ShortName:
                    'First court day a motion for summary judgment/adjudication may be brought against defendant.',
                Caption:
                    'First court day a motion for summary judgment/adjudication may be brought against defendant.',
                Rule: 'CCP 437c(a)(1)',
                CourtId: '$CA:LACEQA',
                IsOnFirmCalendar: false,
                NodeLevel: 1,
                IsCustomCourtRuleSet: false,
                parentFormulaId: 'CA:DISC-02471',
                uniqueFormulaId: 'CA:DISC-02472',
                isPrimaryKeyEvent: false,
                isManualDateOverride: false,
                isManualTimeOverride: false,
                calculationSummary:
                    'Count forward 61 calendar days, if this date lands on a non-court day move the date forward to the next court day.',
                EventTypeId: '$SJ',
                StatusSysId: 1,
                JudgeSysId: null,
                IncludeReminders: true,
                IsUserRuleSet: false,
                InAction: 'I',
                DocketSysId: docketSysId,
                IsAllDay: true,
                NodeParent: 0,
                StartDateObj:
                    event1Date.toISOString().split('T')[0] + 'T00:00:00',
                EndDateObj:
                    event1Date.toISOString().split('T')[0] + 'T00:00:00',
                keyCode: null
            },

            {
                EventSysId: 0,
                EventId: 3,
                Priority: 1,
                LocationSysId: 352,
                ShortName:
                    'Direct calendar court: If first appearance of defendant is made after a notice of all purpose assignment, last court day for defendant to exercise CCP 170.6 challenge to judge.',
                Caption:
                    'Direct calendar court: If first appearance of defendant is made after a notice of all purpose assignment, last court day for defendant to exercise CCP 170.6 challenge to judge.',
                Rule: 'CCP 170.6(a)(2)',
                CourtId: '$CA:LACEQA',
                IsOnFirmCalendar: false,
                NodeLevel: 1,
                IsCustomCourtRuleSet: false,
                parentFormulaId: 'CA:DISC-02471',
                uniqueFormulaId: 'CA:DISC-02473',
                isPrimaryKeyEvent: false,
                isManualDateOverride: false,
                isManualTimeOverride: false,
                calculationSummary:
                    'Count forward 15 calendar days, if this date lands on a non-court day move the date forward to the next court day.',
                EventTypeId: '$PT',
                StatusSysId: 1,
                JudgeSysId: null,
                IncludeReminders: true,
                IsUserRuleSet: false,
                InAction: 'I',
                DocketSysId: docketSysId,
                IsAllDay: true,
                NodeParent: 0,
                StartDateObj:
                    event2Date.toISOString().split('T')[0] + 'T00:00:00',
                EndDateObj:
                    event2Date.toISOString().split('T')[0] + 'T00:00:00',
                keyCode: null
            },

            {
                EventSysId: 0,
                EventId: 1,
                Priority: 1,
                LocationSysId: 352,
                ShortName:
                    'Date of first appearance by defendant (other than by filing answer).',
                Caption:
                    'Date of first appearance by defendant (other than by filing answer).',
                Rule: 'CCP 1014',
                CourtId: '$CA:LACEQA',
                IsOnFirmCalendar: false,
                NodeLevel: 0,
                IsCustomCourtRuleSet: false,
                parentFormulaId: '',
                uniqueFormulaId: 'CA:DISC-02471',
                isPrimaryKeyEvent: true,
                isManualDateOverride: false,
                isManualTimeOverride: false,
                calculationSummary:
                    'Does not have its own calculation and falls on the date you provide.',
                EventTypeId: '$FA',
                StatusSysId: 1,
                JudgeSysId: null,
                IncludeReminders: true,
                IsUserRuleSet: false,
                InAction: 'I',
                DocketSysId: docketSysId,
                IsAllDay: true,
                NodeParent: 0,
                StartDateObj:
                    today.toISOString().split('T')[0] + 'T00:00:00',
                EndDateObj:
                    today.toISOString().split('T')[0] + 'T00:00:00',
                keyCode: '$FA'
            }
        ],

        CompanyId: 1,
        DocketSysID: docketSysId,
        Entity: 'docket',
        InUserSysID: -2,
        activateDocket: true,
        OmittedEvents: []
    };
}