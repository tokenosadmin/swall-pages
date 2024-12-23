import {atom} from 'jotai';
import {atomWithStorage} from 'jotai/utils'
import {
    Channel,
    ChannelUpdate,
    EventDeletion,
    Profile,
    PublicMessage,
    DirectMessage,
    ChannelMessageHide,
    ChannelUserMute,
    MuteList,
    Message,
    Reaction,
    DirectContact,
    ReadMarkMap,
    Keys,
    RavenState,
    CommunityMessage,
    RelayDict
} from 'types';
import Raven from 'raven/raven';


//export const identifiersAtom = atomWithStorage<any[] | undefined>('identifiers', undefined);

export const keysAtom = atomWithStorage<Keys | undefined>('keys', undefined);
export const multiSigAtom = atomWithStorage<string | undefined>('multisigAddress', undefined);
export const relaysInUseAtom = atomWithStorage<RelayDict>('relays_in_use', {});
export const relaysRecommendedAtom = atomWithStorage<RelayDict>('relays_recommended', {});
export const tempPrivAtom = atom<string>('');
export const ravenAtom = atom<Raven | undefined>(undefined);
export const ravenStatusAtom = atom<RavenState>({ready: false, dmsDone: false, syncDone: false});
export const profilesAtom = atom<Profile[]>([]);
export const profileAtom = atom<Profile | null>(null);
export const channelsAtom = atom<Channel[]>([]);
export const channelAtom = atom<Channel | null>(null);
export const currentCreateChannelAtom = atom<any | null>(null);
export const channelToJoinAtom = atom<Channel | null>(null);
export const channelUpdatesAtom = atom<ChannelUpdate[]>([]);
export const eventDeletionsAtom = atom<EventDeletion[]>([]);
export const publicMessagesAtom = atom<PublicMessage[]>([]);
export const communityMessagesAtom = atom<any[]>([])
export const campaignMessagesAtom = atom<any[]>([])
export const replyAtom = atom<any[]>([])
export const directMessagesAtom = atom<DirectMessage[]>([]);
export const directContactsAtom = atom<DirectContact[] | []>([]);
export const directMessageAtom = atom<string | null>(null);
export const profileToDmAtom = atom<Profile | null>(null);
export const channelMessageHidesAtom = atom<ChannelMessageHide[]>([]);
export const channelUserMutesAtom = atom<ChannelUserMute[]>([]);
export const muteListAtom = atom<MuteList>({pubkeys: [], encrypted: ''});
export const leftChannelListAtom = atom<string[]>([]);
export const threadRootAtom = atom<Message | null>(null);
export const reactionsAtom = atom<Reaction[]>([]);
export const backupWarnAtom = atom<boolean>(false);
export const activeMessageAtom = atom<string | null>(null);
export const readMarkMapAtom = atom<ReadMarkMap>({});
export const showRequestsAtom = atom<boolean>(false);
export const spammersAtom = atom<Record<string, number>>({});