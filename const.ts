import {Capacitor} from '@capacitor/core';
import {RelayDict, Platform} from './types/index';


export const DEFAULT_RELAYS: any = {
    // IN_USE, DEFAULT, RECOMMEND, INVALID
    'wss://relay1.nostrchat.io': {read: true, write: true, status: 'IN_USE' , main: false},
    'wss://relay2.nostrchat.io': {read: true, write: true, status: 'IN_USE' , main: false},
    'wss://relay.damus.io': {read: true, write: true, status: 'IN_USE' , main: false},
    'wss://relay.snort.social': {read: true, write: true, status: 'IN_USE' , main: false},
    'wss://nos.lol': {read: false, write: true, status: 'IN_USE' , main: false},
    //'ws://68.183.185.57:8008': {read: true, write: true},
    'wss://balancer.swall.xyz': {read: true, write: true, status: 'DEFAULT' , main: true},
    // 'ws://localhost:8008': {read: true, write: true},
};

export const DEFAULT_RECOMMENDED_RELAYS: any = {
    'wss://relay.primal.net': {read: true, write: true, status: 'IN_USE' , main: false},
    'wss://purplepag.es': {read: true, write: true, status: 'IN_USE' , main: false},
    'wss://relayable.org': {read: true, write: true, status: 'IN_USE' , main: false},
    'wss://e.nos.lol': {read: true, write: true, status: 'IN_USE' , main: false},
}

export const DEFAULT_PICTURE = 'https://abs.twimg.com/sticky/default_profile_images/default_profile.png'



export const MY_CHANNELS = [
    {id: 1, icon: "https://abs.twimg.com/sticky/default_profile_images/default_profile.png", name: "created channel", last_update_datetime: "11:00 AM", last_user: "user1", last_content: "this is latest message",unread_count: 5, subscribers: 100, contributors: 10, current_price: 50, category: 'created'},
    {id: 2, icon: "https://abs.twimg.com/sticky/default_profile_images/default_profile.png", name: "subscribed channel", last_update_datetime: "11:10 AM", last_user: "user2", last_content: "this is latest message",unread_count: 5, subscribers: 100, contributors: 10, current_price: 50, category: 'subscribed'},
    {id: 3, icon: "https://abs.twimg.com/sticky/default_profile_images/default_profile.png", name: "licensed channel", last_update_datetime: "11:49 AM", last_user: "user3", last_content: "this is latest message",unread_count: 5, subscribers: 100, contributors: 10, current_price: 50, category: 'licensed'}
]

export const MESSAGE_PER_PAGE = 30;
export const ACCEPTABLE_LESS_PAGE_MESSAGES = 5;
export const SCROLL_DETECT_THRESHOLD = 5;

export const GAS_FEE = 0.1
export const BUY_PROTOCOL_FEE = 0.05
export const SELL_PROTOCOL_FEE = 0.05
export const MINIMUM_SUBJECT_FEE = 0.05
export const MAXIMUM_SUBJECT_FEE = 0.2

export const SHORT_TERM_TIME = 86400000
export const LONG_TERM_TIME = 864000000
export const HOLD_TERM_TIME = 2592000000
export const HOLD_TIGHT_TERM_TIME = 18446744073709551615

export const SHORT_TERM_FEE_PERCENT = 20
export const LONG_TERM_FEE_PERCENT = 15
export const HOLD_TERM_FEE_PERCENT = 10
export const HOLD_TIGHT_TERM_FEE_PERCENT = 5


export const LICENSE_TRANSACTION_TYPE = {
    BUY: 'BUY',
    SELL: 'SELL'
}

export const LICENSE_STATUS = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE'
}

export const MEMBER_STATUS = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE'
}

export const LICENSE_TYPE = {
    BUY: 'BUY',
    SELL: 'SELL'
}

export const FOLLOW_STATUS = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE'
}

export const REPLY_STATUS = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE'
}

export const CHAT_STATUS = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE'
}

export const PROTOCOL_DESTINATION = '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'

export const EXPLORED_CHANNELS = [
    {id: 'f412192fdc846952c75058e911d37a7392aa7fd2e727330f4344badc92fb8a22', icon: "https://abs.twimg.com/sticky/default_profile_images/default_profile.png", name: "Global Chat", last_update_datetime: new Date().toLocaleTimeString(), about:"Whatever you want it to be, just be nice", subscribers: 0, contributors: 0, current_price: 0, category: 'explored'},
]

export const PLATFORM = Capacitor.getPlatform() as Platform;

export const DEFAULT_THEME: any = 'light';

export const DEFAULT_AVATAR = 'https://abs.twimg.com/sticky/default_profile_images/default_profile.png'

export const CKB_SHANOON = 100000000

export const SUI_MIST = 1000000000

export const NETWORK_FEE_PERCENT = 6

export const CHANNEL_FEE_USD= 5

export const WITHDRAW_LIMIT_PER_DAY = 1 * SUI_MIST

export const TOTAL_KV_API_ROUTE = '/api/totalKV'

export const CHANNEL_ROLE_CHECK = '/api/roleCheck'

// recover
export const RECOVERY_SUFFIX = 'recovery'
export const RECOVERY_CREATE_ROUTE = '/recover/add'
export const RECOVERY_CREATE_KV_ROUTE = '/api/recover/createkv'
export const RECOVERY_MAIN_CREATE_KV_API_ROUTE = '/api/recover/main/createkv'
export const RECOVERY_MAIN_MUTATE_API_ROUTE = '/api/recover/main/mutate'
export const RECOVERY_MAIN_REMOVE_KV_API_ROUTE = '/api/recover/main/removekv'
export const RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE = '/api/recover/main/getkv'
export const RECOVERY_EMAIL1_CREATE_KV_API_ROUTE = '/api/recover/email1/createkv'
export const RECOVERY_EMAIL1_MUTATE_API_ROUTE = '/api/recover/email1/mutate'
export const RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE = '/api/recover/email1/removekv'
export const RECOVERY_EMAIL1_RETRIEVE_KV_API_ROUTE = '/api/recover/email1/getkv'
export const RECOVERY_EMAIL2_CREATE_KV_API_ROUTE = '/api/recover/email2/createkv'
export const RECOVERY_EMAIL2_MUTATE_API_ROUTE = '/api/recover/email2/mutate'
export const RECOVERY_EMAIL2_REMOVE_KV_API_ROUTE = '/api/recover/email2/removekv'
export const RECOVERY_EMAIL2_RETRIEVE_KV_API_ROUTE = '/api/recover/email2/getkv'
export const RECOVERY_RETRIEVE_KV_ROUTE = '/api/recover/getkv'
export const RECOVERY_REMOVE_KV_ROUTE = '/api/recover/removekv'
export const MAIN_SUFFIX = 'main'
export const EMAIL1_SUFFIX = 'email1'
export const EMAIL2_SUFFIX = 'email2'
export const NEW_EMAIL1_IDENTIFIER = 'newEmail1'
export const NEW_EMAIL2_IDENTIFIER = 'newEmail2'
export const MAIN_CHANGE_IDENTIFIER = 'mainChange'
export const AUTH_IDENTIFIER = 'auth'

// apple
export const APPLE_SUFFIX = 'apple'
export const APPLE_CREATE_KV_API_ROUTE = '/api/recover/apple/createkv'
export const APPLE_RETRIEVE_KV_API_ROUTE = '/api/recover/apple/getkv'
export const APPLE_REMOVE_KV_ROUTE = '/api/recover/apple/removekv'

// multisig
export const MULTISIG_SUFFIX = 'multisig'
export const MULTISIG_MUTATE_API_ROUTE = '/api/multisig/mutate'
export const MULTISIG_CREATE_KV_ROUTE = '/api/multisig/createkv'
export const MULTISIG_RETRIEVE_KV_ROUTE = '/api/multisig/getkv'
export const MULTISIG_RETRIEVE_BY_MULTISIG_ADDRESS_API_ROUTE = '/api/multisig/getbymultisig'

// passkey
export const PASSKEY_SUFFIX = 'passkey'
export const PASSKEY_CREATE_API_ROUTE = '/api/passkey/create'
export const PASSKEY_CREATE_KV_API_ROUTE = '/api/passkey/createkv'
export const PASSKEY_RETRIEVE_KV_API_ROUTE = '/api/passkey/getkv'
export const PASSKEY_RETRIEVE_BY_ADDRESS_API_ROUTE = '/api/passkey/getbyaddress'
export const PASSKEY_REMOVE_KV_API_ROUTE = '/api/passkey/removekv'
export const PASSKEY_CREATE_ROUTE = '/passkey/create'
export const NEW_PASSKEY_IDENTIFIER = 'newPasskey'

// nostr
export const NOSTR_RETRIEVE_KV_API_ROUTE = '/api/nostr/getkv'
export const NOSTR_CREATE_ROUTE = '/nostr/create'
export const NOSTR_IMPORT_ROUTE = '/nostr/import'
export const NOSTR_SUFFIX = 'nostr'
export const NOSTR_CREATE_KV_API_ROUTE = '/api/nostr/createkv'
export const NOSTR_CREATE_API_ROUTE = '/api/nostr/create'
export const NEW_NOSTR_IDENTIFIER = 'newNostr'
// confirm
export const CONFIRM_ROUTE = '/confirm'

// profile
export const PROFILE_MUTATE_ROUTE = '/profile/mutate'
export const PROFILE_CREATE_ROUTE = '/profile/create'
export const PROFILE_EDIT_ROUTE = '/profile/edit'
export const PROFILE_QR_ROUTE = '/profile/qr'
export const PROFILE_DETAILS_ROUTE = '/profile/details'
export const PROFILE_INVITE_ROUTE = '/profile/invite'
export const PROFILE_CREATE_API_ROUTE = '/api/profile/create'
export const PROFILE_RETRIEVE_KV_API_ROUTE = '/api/profile/getkv'
export const PROFILE_CREATE_API_KV_ROUTE = '/api/profile/createkv'
export const PROFILE_GET_BY_EVENT_ID_API_ROUTE = '/api/profile/getbyeventid'
export const PROFILE_GET_BY_MULTISIG_ADDRESS_API_ROUTE = '/api/profile/getbymultisigaddress'
export const PROFILE_GET_ALL_BY_PAGE_API_ROUTE = '/api/profile/getallbypage'
export const PROFILE_SUFFIX = 'profile'

// channel
export const CHANNEL_MODULE_ROUTE = '/channel'
export const CHANNEL_CREATE_ROUTE = '/channel/create'
export const CHANNEL_DETAILS_ROUTE = '/channel/details'
export const CHANNEL_CONFIRM_ROUTE = '/channel/confirm'
export const CHANNEL_OVERVIEW_ROUTE = '/channel/overview'
export const CHANNEL_EXPLORE_ROUTE = '/channel/explore'
export const CHANNEL_CREATOR_BIO_ROUTE = '/channel/creator'
export const CHANNEL_GALLERY_API_ROUTE = '/api/channel/total'
export const CHECK_CREATOR_ROLE_API_ROUTE = '/api/channel/role'
export const CHANNEL_GET_BY_ADDRESS_API_ROUTE = '/api/channel/getByAddress'
export const CHANNEL_MYCHANNELS_ROUTE = '/channel/mychannels'
export const CHANNEL_CREATE_API_ROUTE = '/api/channel/create'
export const CHANNEL_EXPLORE_API_ROUTE = '/api/channel/explore'
export const CHANNEL_MYCHANNELS_API_ROUTE = '/api/channel/mychannels'
export const CHANNEL_RETRIEVE_KV_API_ROUTE = '/api/channel/getkv'
export const CHANNEL_MUTATE_API_ROUTE = '/api/channel/mutate'
export const CHANNEL_CREATE_KV_API_ROUTE = '/api/channel/createkv'
export const CHANNEL_MUTATEDB_API_ROUTE = '/api/channel/mutatedb'
export const CHANNEL_MUTATEKV_API_ROUTE = '/api/channel/mutatekv'
export const CHANNEL_TOTAL_KV_API_ROUTE = '/api/channel/totalKV'
export const CHANNEL_GET_BY_EVENT_ID_API_ROUTE = '/api/channel/getbyeventid'
export const CHANNEL_SUFFIX = 'channel'

// member
export const MEMBER_CREATE_API_ROUTE = '/api/member/create'
export const CHECK_MEMBER_ROLE_API_ROUTE = '/api/member/role'
export const MEMBER_RETRIEVE_KV_API_ROUTE = '/api/member/getkv'
export const MEMBER_MUTATE_API_ROUTE = '/api/member/mutate'
export const MEMBER_CREATE_KV_API_ROUTE = '/api/member/createkv'
export const MEMBER_JOIN_API_ROUTE = '/api/member/join'
export const MEMBER_EXIT_API_ROUTE = '/api/member/exit'
export const MEMBER_MUTATEKV_API_ROUTE = '/api/member/mutatekv'
export const MEMBER_REMOVEKV_API_ROUTE = '/api/member/removekv'
export const MEMBER_ADDRESS_OVERVIEW_MINUS_KV_API_ROUTE = '/api/member/addressOverviewMinus'
export const MEMBER_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE = '/api/member/addressOverviewPlus'
export const MEMBER_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE = '/api/member/channelOverviewPlus'
export const MEMBER_CHANNEL_OVERVIEW_MINUS_KV_API_ROUTE = '/api/member/channelOverviewMinus'
export const MEMBER_CHANNEL_TOTAL_API_ROUTE = '/api/member/total'
export const MEMBER_CHANNEL_TOTAL_KV_API_ROUTE = '/api/member/channelTotalKV'
export const MEMBER_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE = '/api/member/getbyAddressIdentifier'
export const MEMBER_SUFFIX = 'member'


// license
export const LICENSE_CREATE_API_ROUTE = '/api/license/create'
export const CHECK_LICENSE_ROLE_API_ROUTE = '/api/license/role'
export const LICENSE_BUY_API_ROUTE = '/api/license/buy'
export const LICENSE_SELL_API_ROUTE = '/api/license/sell'
export const LICENSE_SELL_MUTATEDB_API_ROUTE = '/api/license/sell/mutatedb'
export const LICENSE_BUY_MUTATEDB_API_ROUTE = '/api/license/buy/mutatedb'
export const LICENSE_MUTATEFALSE_API_ROUTE = '/api/license/mutatefalse'
export const LICENSE_MUTATEKV_API_ROUTE = '/api/license/mutatekv'
export const LICENSE_REMOVEKV_API_ROUTE = '/api/license/removekv'
export const LICENSE_CREATE_KV_API_ROUTE = '/api/license/createkv'
export const LICENSE_CREATE_BUY_KV_API_ROUTE = '/api/license/createbuykv'
export const LICENSE_REMOVE_BUY_KV_API_ROUTE = '/api/license/removebuykv'
export const LICENSE_COUNT_BUY_KV_API_ROUTE = '/api/license/countbuykv'
export const LICENSE_CREATE_SELL_KV_API_ROUTE = '/api/license/createsellkv'
export const LICENSE_REMOVE_SELL_KV_API_ROUTE = '/api/license/removesellkv'
export const LICENSE_COUNT_SELL_KV_API_ROUTE = '/api/license/countsellkv'
export const LICENSE_GET_BY_EVENT_ID_API_ROUTE = '/api/license/getbyeventid'
export const LICENSE_ADDRESS_OVERVIEW_MINUS_KV_API_ROUTE = '/api/license/addressOverviewMinus'
export const LICENSE_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE = '/api/license/addressOverviewPlus'
export const LICENSE_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE = '/api/license/channelOverviewPlus'
export const LICENSE_CHANNEL_OVERVIEW_MINUS_KV_API_ROUTE = '/api/license/channelOverviewMinus'
export const LICENSE_CHANNEL_SELL_TOTAL_KV_API_ROUTE = '/api/license/sellChannelKV'
export const LICENSE_CAHNNEL_TOTAL_API_ROUTE = '/api/license/total'
export const LICENSE_CAHNNEL_TOTAL_KV_API_ROUTE = '/api/license/channelTotalKV'
export const LICENSE_GET_BY_CHANNEL_API_ROUTE = '/api/license/getbychannel'
export const LICENSE_SUFFIX = 'license'

// post
export const POST_GALLERY_API_ROUTE = '/api/post/total'
export const POST_CHANNEL_ROUTE = '/post/channel'
export const POST_DETAILS_ROUTE = '/post/details'
export const POST_MUTATE_API_ROUTE = '/api/post/upsert'
export const POST_GET_BY_ADDRESS_AND_CHANNEL_API_ROUTE = '/api/post/getByAddressAndChannel'
export const POST_GET_BY_ADDRESS_API_ROUTE = '/api/post/getByAddress'
export const POST_GET_BY_EVENT_ID_API_ROUTE = '/api/post/getbyevent'

// message
export const MESSAGE_CREATE_ROUTE = '/api/message/create'
export const MESSAGE_RETRIEVE_KV_ROUTE = '/api/message/getkv'

// settings
export const SETTINGS_ROUTE = '/settings'
export const SETTINGS_PRIVACY_ROUTE = '/settings/privacy'
export const SETTINGS_RELAY_ROUTE = '/settings/relay'
export const SETTINGS_RELAY_CREATE_RECOMMEND_API_ROUTE = '/api/relay/recommend/createkv'
export const SETTINGS_RELAY_CREATE_IN_USE_API_ROUTE = '/api/relay/inuse/createkv'
export const SETTINGS_RELAY_GET_IN_USE_API_ROUTE = '/api/relay/inuse/getinuse'
export const SETTINGS_RELAY_GET_RECOMMEND_API_ROUTE = '/api/relay/recommend/getkv'
export const SETTINGS_RELAY_REMOVE_RECOMMEND_API_ROUTE = '/api/relay/recommend/removekv'
export const SETTINGS_RELAY_REMOVE_IN_USE_API_ROUTE = '/api/relay/inuse/removekv'
export const SETTINGS_IN_USE_RELAY_SUFFIX = 'inuse'
export const SETTINGS_RECOMMEND_RELAY_SUFFIX = 'recommend'
export const SETTINGS_RELAY_GET_KV_API_ROUTE = '/api/relay/getkv'
export const SETTINGS_RELAY_GET_IN_USE_KV_API_ROUTE = '/api/relay/getInUseKV'
export const SETTINGS_RELAY_GET_RECOMMEND_KV_API_ROUTE = '/api/relay/getRecommendKV'
export const SETTINGS_RELAY_MUTATE_KV_API_ROUTE = '/api/relay/mutatekv'
export const SETTINGS_RELAY_MUTATE_IN_USE_KV_API_ROUTE = '/api/relay/mutateInUseKV'
export const SETTINGS_RELAY_MUTATE_RECOMMEND_KV_API_ROUTE = '/api/relay/mutateRecommendKV'

export const SETTINGS_RELAY_SUFFIX = 'relay'

// wallet
export const WALLET_HOME_ROUTE = '/wallet/home'
export const WALLET_WITHDRAW_ROUTE = '/wallet/withdraw'
export const WALLET_HISTORY_ROUTE = '/wallet/history'
export const WALLET_TRANSACTION_ROUTE = '/wallet/transaction'
export const WALLET_LICENSES_API_ROUTE = '/api/license/walletlicenses'
export const WALLET_LICENSE_GET_PRICE_API_ROUTE = '/api/license/getprice'

// contact
export const CONTACT_MY_ROUTE = '/contact/my'
export const CONTACT_EXPLORE_ROUTE = '/contact/explore'
export const CONTACT_SWALL_DETAILS_ROUTE = '/contact/details'
export const CONTACT_IN_SWALL_DETAILS_ROUTE = '/contact/indetails'
export const CONTACT_OUT_SWALL_DETAILS_ROUTE = '/contact/outdetails'
export const CONTACT_MY_DETAILS_ROUTE = '/contact/mydetails'
export const CONTACT_MYCONTACTS_API_ROUTE = '/api/contact/mycontacts'
export const CONTACT_FOLLOW_API_ROUTE = '/api/contact/follow'
export const CONTACT_UNFOLLOW_API_ROUTE = '/api/contact/unfollow'
export const CONTACT_MUTATE_API_ROUTE = '/api/contact/mutate'
export const CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE = '/api/contact/getbyAddressIdentifier'
export const CONTACT_GET_FOLLOWING_LIST_API_ROUTE = '/api/contact/getfollowinglist'
export const CONTACT_GET_FOLLOWERS_LIST_API_ROUTE = '/api/contact/getFollowers'


// chat
export const CHAT_MY_ROUTE = '/chat/my'
export const CHAT_DM_ROUTE = '/chat/dm'
export const DM_MUTATE_API_ROUTE = '/api/dm/mutate'
export const CHAT_CHANNEL_ROUTE = '/chat/channel'
export const CHAT_CHANNEL_MUTATE_API_ROUTE = '/api/chat/mutate'
export const CHAT_GET_MY_CHATS_API_ROUTE = '/api/chat/getMyChats'
export const CHAT_GET_MY_DMs_API_ROUTE = '/api/dm/getMyDMs'

// reply
export const REPLY_MUTATE_API_ROUTE = '/api/reply/mutate'
export const REPLY_GET_MY_REPLIES_API_ROUTE = '/api/reply/getMyReplies'