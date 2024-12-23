import {useMemo} from 'react';
import {useAtom} from 'jotai';
import {
    eventDeletionsAtom,
    channelMessageHidesAtom,
    channelUserMutesAtom,
    muteListAtom,
    campaignMessagesAtom,
} from 'atoms';

const useLiveCampaignMessages = (campaignId?: string) => {
    const [campaignMessages] = useAtom(campaignMessagesAtom);
    const [eventDeletions] = useAtom(eventDeletionsAtom);
    const [channelMessageHides] = useAtom(channelMessageHidesAtom);
    const [_channelUserMutes] = useAtom(channelUserMutesAtom);
    const [muteList] = useAtom(muteListAtom);

    // accidentally muted myself -_-
    //const channelUserMutes = useMemo(() => _channelUserMutes.filter(x => x.pubkey !== keys?.pub), [_channelUserMutes, keys]);
    console.log(campaignId)
    const clean = useMemo(() => campaignMessages.sort((a, b) => a.created - b.created), [campaignMessages])

    return useMemo(() => clean
        .filter(c => c.root === campaignId)
        .map(c => ({...c, children: clean.filter(x => x.root === c.id)})), [clean, campaignId]);
}

export default useLiveCampaignMessages;