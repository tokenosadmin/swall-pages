

export type Platform = 'web' | 'ios' | 'android'

export type SyntheticPrivKey = 'nip07' | 'none';
export type PrivKey = string | SyntheticPrivKey;

export type RavenState = { ready: boolean, dmsDone: boolean, syncDone: boolean };

export type Keys = {
    pub: string;
    priv: string;
} | {
    pub: string;
    priv: SyntheticPrivKey;
} | null;


export type Metadata = {
    name: string,
    about: string,
    picture: string
}

export type DirectContact = { pub: string, npub: string };

export type Profile = { id: string, creator: string, created: number, nip05: string, bio: string} & any;

export type Channel = { id: string, creator: string, created: number } & any;

export type ChannelUpdate = { channelId: string } & Channel;

export type EventDeletion = { eventId: string, why: string };

export type PublicMessage = { id: string, root: string, content: string, creator: string, created: number, children?: PublicMessage[], reactions?: Reaction[], mentions: any[] };

export type CommunityMessage = { id: string, root: string, content: string, creator: string, created: number, children?: CommunityMessage[], reactions?: Reaction[], mentions: any[], community: boolean, myself: boolean};

export type DirectMessage = { id: string, root?: string, content: string, peer: string, creator: string, created: number, children?: DirectMessage[], reactions?: Reaction[], mentions: string[], decrypted: boolean };

export type Message = PublicMessage | DirectMessage;

export type ChannelMessageHide = { id: string, reason: string };

export type ChannelUserMute = { pubkey: string, reason: string };

export type RelayDict = Record<string, { read: boolean; write: boolean, status: string, main: boolean }>;

export type MuteList = { pubkeys: string[], encrypted: string };

export type Reaction = { id: string, message: string, peer: string, content: string, creator: string, created: number };

export type ReactionCombined = { symbol: string, authors: string[], count: number, userReaction: Reaction | undefined };

export type ReadMarkMap = Record<string, number>;

export type ChannelCreated = {
    id: string,
    channel_id: string,
    channel_pool_id: string,
    timestamp_ms: number,
    owner: string,  
    name: string,
    description: string,
    avatar: string
}

export type LicenseCreated = {
    license_id: string,
    channel_pool_id: string,
    price: number,
    buyer: string,
    buy_protocol_fee: number,
    buy_subject_fee: number,
    coefficient: number,
    timestamp_ms: number
}

export type LicenseSold = {
    license_id: string,
    channel_pool_id: string,
    price: number,
    seller: string,
    sell_protocol_fee: number,
    sell_subject_fee: number,
    coefficient: number,
    timestamp_ms: number
}

export type CampaignCreated = {
    id: string,
    campaign_id: string,
    campaign_post_id: string,
    timestamp_ms: number,
    owner: string,
}

export type ReferralCreated = {
    referral_id: string,
    campaign_id: string,
    referrer: string,
    link: string,
    timestamp_ms: number,
}

export type ClaimCreated = {
    claim_id: string,
    campaign_id: string,
    claimer: string,
    amount_claimed: number,
    timestamp_ms: number,
}

export type TopUpCreated = {
    id: string,
    campaign_id: string,
    top_up_token_mist: number,
    timestamp_ms: number,
}
