export function buildDefaultRemindersPayload({
    docketSysId,
    eventSysIds,
    event1Date,
    event2Date,
    today
}) {

    const recurringEvents = [
        {
            EventSysId: eventSysIds[0],
            NewEventStartdate:
                event1Date.toISOString().split('T')[0],

            NewEventEnddate:
                event1Date.toISOString().split('T')[0]
        },

        {
            EventSysId: eventSysIds[1],
            NewEventStartdate:
                event2Date.toISOString().split('T')[0],

            NewEventEnddate:
                event2Date.toISOString().split('T')[0]
        },

        {
            EventSysId: eventSysIds[2],
            NewEventStartdate:
                today.toISOString().split('T')[0],

            NewEventEnddate:
                today.toISOString().split('T')[0]
        }
    ];

    return {
        DctSysId: docketSysId,
        RecurringEvents: recurringEvents
    };
}