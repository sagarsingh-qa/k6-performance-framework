export function buildDefaultRemindersPayload({
    docketSysId,
    eventDetails
}) {

    return {
        DctSysId: docketSysId,

        RecurringEvents:
            eventDetails.map(ev => ({

                EventSysId:
                    ev.eventSysId,

                NewEventStartDate:
                    ev.eventStartdate,

                NewEventEndDate:
                    ev.eventEnddate
            }))
    };
}