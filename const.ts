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
    INACTIVE: 'INACTIVE',
    PENDING: 'PENDING',
    REJECTED: 'REJECTED'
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

export const WITHDRAW_LIMIT_PER_DAY = 10

export const TOTAL_KV_API_ROUTE = '/api/totalKV'

export const CHANNEL_ROLE_CHECK = '/api/roleCheck'

export const LOGIN_ROUTE = '/authzk/login'

// recover
export const RECOVERY_SUFFIX = 'recovery'
export const RECOVERY_CREATE_ROUTE = '/recover/add'
export const RECOVERY_CREATE_KV_ROUTE = '/api/recover/createkv'
export const RECOVERY_PRE_PROFILE_CREATE_KV_API_ROUTE = '/api/recover/preprofile/createkv'
export const RECOVERY_PRE_PROFILE_RETRIEVE_KV_API_ROUTE = '/api/recover/preprofile/getkv'
export const RECOVERY_MAIN_CREATE_KV_API_ROUTE = '/api/recover/main/createkv'
export const RECOVERY_MAIN_MUTATE_API_ROUTE = '/api/recover/main/mutate'
export const RECOVERY_MAIN_REMOVE_KV_API_ROUTE = '/api/recover/main/removekv'
export const RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE = '/api/recover/main/getkv'
export const RECOVERY_EXISTING_MAIN_RETRIEVE_KV_API_ROUTE = '/api/recover/main/getExistingKV'
export const RECOVERY_EMAIL1_CREATE_KV_API_ROUTE = '/api/recover/email1/createkv'
export const RECOVERY_EMAIL1_MUTATE_API_ROUTE = '/api/recover/email1/mutate'
export const RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE = '/api/recover/email1/removekv'
export const RECOVERY_EMAIL1_RETRIEVE_KV_API_ROUTE = '/api/recover/email1/getkv'
export const RECOVERY_EXISTING_EMAIL1_RETRIEVE_KV_API_ROUTE = '/api/recover/email1/getExistingKV'
export const RECOVERY_EMAIL2_CREATE_KV_API_ROUTE = '/api/recover/email2/createkv'
export const RECOVERY_EMAIL2_MUTATE_API_ROUTE = '/api/recover/email2/mutate'
export const RECOVERY_EMAIL2_REMOVE_KV_API_ROUTE = '/api/recover/email2/removekv'
export const RECOVERY_EMAIL2_RETRIEVE_KV_API_ROUTE = '/api/recover/email2/getkv'
export const RECOVERY_EXISTING_EMAIL2_RETRIEVE_KV_API_ROUTE = '/api/recover/email2/getExistingKV'
export const RECOVERY_RETRIEVE_KV_ROUTE = '/api/recover/getkv'
export const RECOVERY_REMOVE_KV_ROUTE = '/api/recover/removekv'
export const CONFIRM_CREATE_KV_API_ROUTE = '/api/confirm/createkv'
export const CONFIRM_RETRIEVE_KV_API_ROUTE = '/api/confirm/getkv'
export const MAIN_SUFFIX = 'main'
export const EMAIL1_SUFFIX = 'email1'
export const EMAIL2_SUFFIX = 'email2'
export const PRE_PROFILE_SUFFIX = 'preprofile'
export const CONFIRM_SUFFIX = 'confirm'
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
export const CHANNEL_GET_ALL_API_ROUTE = '/api/channel/getAllByAddress'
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
export const LICENSE_RETRIEVE_KV_API_ROUTE = '/api/license/getlicensekv'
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
export const DM_KV_MUTATE_API_ROUTE = '/api/dm/mutatekv'
export const CHAT_CHANNEL_ROUTE = '/chat/channel'
export const CHAT_CHANNEL_MUTATE_API_ROUTE = '/api/chat/mutate'
export const CHAT_CHANNEL_KV_MUTATE_API_ROUTE = '/api/chat/mutatekv'
export const CHAT_GET_MY_CHATS_API_ROUTE = '/api/chat/getMyChats'
export const CHAT_GET_MY_DMs_API_ROUTE = '/api/dm/getMyDMs'
export const CHAT_SUFFIX = 'chat'
export const DM_SUFFIX = 'dm'
// reply
export const REPLY_MUTATE_API_ROUTE = '/api/reply/mutate'
export const REPLY_MUTATE_KV_API_ROUTE = '/api/reply/mutatekv'
export const REPLY_GET_MY_REPLIES_API_ROUTE = '/api/reply/getMyReplies'
export const REPLY_SUFFIX = 'reply'

// share
export const SHARE_GET_KV_API_ROUTE = '/api/share/getkv'
export const SHARE_CHECK_KEY_EXISTS_KV_API_ROUTE = '/api/share/checkKeyExists'
export const SHARE_CREATE_KV_API_ROUTE = '/api/share/createkv'
export const SHARE_SUFFIX = 'share'

// campaign
export const CAMPAIGN_MARKETPLACE_ROUTE = '/market'
export const CAMPAIGN_CREATE_ROUTE = '/campaign/create'
export const CAMPAIGN_CONFIRM_ROUTE = '/campaign/confirm'
export const CAMPAIGN_MY_CAMPAIGNS_ROUTE = '/campaign/mycampaigns'
export const CAMPAIGN_EXPLORE_ROUTE = '/campaign/explore'
export const CAMPAIGN_DETAILS_ROUTE = '/campaign/details'
export const CAMPAIGN_STATS_ROUTE = '/campaign/stats'
export const CAMPAIGN_MUTATE_API_ROUTE = '/api/campaign/mutate'
export const CAMPAIGN_REFERRAL_MUTATE_API_ROUTE = '/api/refer/mutate'
export const CAMPAIGN_REFERRAL_MUTATEDB_API_ROUTE = '/api/refer/mutatedb'
export const CAMPAIGN_REFERRAL_MUTATEKV_API_ROUTE = '/api/refer/mutatekv'
export const CAMPAIGN_TOPUP_MUTATE_API_ROUTE = '/api/topup/mutate'
export const CAMPAIGN_TOPUP_MUTATEDB_API_ROUTE = '/api/topup/mutatedb'
export const CAMPAIGN_TOPUP_MUTATEKV_API_ROUTE = '/api/topup/mutatekv'
export const CAMPAIGN_CLAIM_MUTATE_API_ROUTE = '/api/claim/mutate'
export const CAMPAIGN_CLAIM_MUTATEDB_API_ROUTE = '/api/claim/mutatedb'
export const CAMPAIGN_CLAIM_MUTATEKV_API_ROUTE = '/api/claim/mutatekv'
export const CAMPAIGN_MUTATE_CLAIM_API_ROUTE = '/api/claim/mutate'
export const CAMPAIGN_MUTATEDB_API_ROUTE = '/api/campaign/mutatedb'
export const CAMPAIGN_MUTATEKV_API_ROUTE = '/api/campaign/mutatekv'
export const CAMPAIGN_STATS_MUTATEKV_API_ROUTE = '/api/campaign/stats/mutatekv'
export const CAMPAIGN_MY_CAMPAIGNS_API_ROUTE = '/api/campaign/mycampaigns'
export const CAMPAIGN_TOPUP_GET_FIRST_BY_TIMESTAMP_API_ROUTE = '/api/topup/getFirstByTimestamp'
export const CAMPAIGN_EXPLORE_API_ROUTE = '/api/campaign/explore'
export const CAMPAIGN_POST_ROUTE = '/campaign/post'
export const CAMPAIGN_GET_KV_API_ROUTE = '/api/campaign/getkv'
export const CAMPAIGN_SUFFIX = 'campaign'
export const CAMPAIGN_REFERRALS_SUFFIX = 'referrals'
export const CLAIM_SUFFIX = 'claim'
export const CAMPAIGN_STATS_TOTAL_IMPRESSIONS_MUTATE_KV_API_ROUTE = '/api/campaign/stats/totalImpressions'
export const CAMPAIGN_STATS_TOTAL_CLICKS_MUTATE_KV_API_ROUTE = '/api/campaign/stats/totalClicks'
export const CAMPAIGN_STATS_TOTAL_SHARES_MUTATE_KV_API_ROUTE = '/api/campaign/stats/totalShares'
export const CAMPAIGN_STATS_TOTAL_AD_IMPRESSIONS_MUTATE_KV_API_ROUTE = '/api/campaign/stats/totalAdImpressions'
export const CAMPAIGN_STATS_GET_KV_API_ROUTE = '/api/campaign/stats/getkv'


export interface CountryType {
    code: string;
    label: string;
    phone: string;
    suggested?: boolean;
}

export const COUNTRIES: readonly CountryType[] = [
    { code: 'AD', label: 'Andorra', phone: '376' },
    {
      code: 'AE',
      label: 'United Arab Emirates',
      phone: '971',
    },
    { code: 'AF', label: 'Afghanistan', phone: '93' },
    {
      code: 'AG',
      label: 'Antigua and Barbuda',
      phone: '1-268',
    },
    { code: 'AI', label: 'Anguilla', phone: '1-264' },
    { code: 'AL', label: 'Albania', phone: '355' },
    { code: 'AM', label: 'Armenia', phone: '374' },
    { code: 'AO', label: 'Angola', phone: '244' },
    { code: 'AQ', label: 'Antarctica', phone: '672' },
    { code: 'AR', label: 'Argentina', phone: '54' },
    { code: 'AS', label: 'American Samoa', phone: '1-684' },
    { code: 'AT', label: 'Austria', phone: '43' },
    {
      code: 'AU',
      label: 'Australia',
      phone: '61',
      suggested: true,
    },
    { code: 'AW', label: 'Aruba', phone: '297' },
    { code: 'AX', label: 'Alland Islands', phone: '358' },
    { code: 'AZ', label: 'Azerbaijan', phone: '994' },
    {
      code: 'BA',
      label: 'Bosnia and Herzegovina',
      phone: '387',
    },
    { code: 'BB', label: 'Barbados', phone: '1-246' },
    { code: 'BD', label: 'Bangladesh', phone: '880' },
    { code: 'BE', label: 'Belgium', phone: '32' },
    { code: 'BF', label: 'Burkina Faso', phone: '226' },
    { code: 'BG', label: 'Bulgaria', phone: '359' },
    { code: 'BH', label: 'Bahrain', phone: '973' },
    { code: 'BI', label: 'Burundi', phone: '257' },
    { code: 'BJ', label: 'Benin', phone: '229' },
    { code: 'BL', label: 'Saint Barthelemy', phone: '590' },
    { code: 'BM', label: 'Bermuda', phone: '1-441' },
    { code: 'BN', label: 'Brunei Darussalam', phone: '673' },
    { code: 'BO', label: 'Bolivia', phone: '591' },
    { code: 'BR', label: 'Brazil', phone: '55' },
    { code: 'BS', label: 'Bahamas', phone: '1-242' },
    { code: 'BT', label: 'Bhutan', phone: '975' },
    { code: 'BV', label: 'Bouvet Island', phone: '47' },
    { code: 'BW', label: 'Botswana', phone: '267' },
    { code: 'BY', label: 'Belarus', phone: '375' },
    { code: 'BZ', label: 'Belize', phone: '501' },
    {
      code: 'CA',
      label: 'Canada',
      phone: '1',
      suggested: true,
    },
    {
      code: 'CC',
      label: 'Cocos (Keeling) Islands',
      phone: '61',
    },
    {
      code: 'CD',
      label: 'Congo, Democratic Republic of the',
      phone: '243',
    },
    {
      code: 'CF',
      label: 'Central African Republic',
      phone: '236',
    },
    {
      code: 'CG',
      label: 'Congo, Republic of the',
      phone: '242',
    },
    { code: 'CH', label: 'Switzerland', phone: '41' },
    { code: 'CI', label: "Cote d'Ivoire", phone: '225' },
    { code: 'CK', label: 'Cook Islands', phone: '682' },
    { code: 'CL', label: 'Chile', phone: '56' },
    { code: 'CM', label: 'Cameroon', phone: '237' },
    { code: 'CN', label: 'China', phone: '86' },
    { code: 'CO', label: 'Colombia', phone: '57' },
    { code: 'CR', label: 'Costa Rica', phone: '506' },
    { code: 'CU', label: 'Cuba', phone: '53' },
    { code: 'CV', label: 'Cape Verde', phone: '238' },
    { code: 'CW', label: 'Curacao', phone: '599' },
    { code: 'CX', label: 'Christmas Island', phone: '61' },
    { code: 'CY', label: 'Cyprus', phone: '357' },
    { code: 'CZ', label: 'Czech Republic', phone: '420' },
    {
      code: 'DE',
      label: 'Germany',
      phone: '49',
      suggested: true,
    },
    { code: 'DJ', label: 'Djibouti', phone: '253' },
    { code: 'DK', label: 'Denmark', phone: '45' },
    { code: 'DM', label: 'Dominica', phone: '1-767' },
    {
      code: 'DO',
      label: 'Dominican Republic',
      phone: '1-809',
    },
    { code: 'DZ', label: 'Algeria', phone: '213' },
    { code: 'EC', label: 'Ecuador', phone: '593' },
    { code: 'EE', label: 'Estonia', phone: '372' },
    { code: 'EG', label: 'Egypt', phone: '20' },
    { code: 'EH', label: 'Western Sahara', phone: '212' },
    { code: 'ER', label: 'Eritrea', phone: '291' },
    { code: 'ES', label: 'Spain', phone: '34' },
    { code: 'ET', label: 'Ethiopia', phone: '251' },
    { code: 'FI', label: 'Finland', phone: '358' },
    { code: 'FJ', label: 'Fiji', phone: '679' },
    {
      code: 'FK',
      label: 'Falkland Islands (Malvinas)',
      phone: '500',
    },
    {
      code: 'FM',
      label: 'Micronesia, Federated States of',
      phone: '691',
    },
    { code: 'FO', label: 'Faroe Islands', phone: '298' },
    {
      code: 'FR',
      label: 'France',
      phone: '33',
      suggested: true,
    },
    { code: 'GA', label: 'Gabon', phone: '241' },
    { code: 'GB', label: 'United Kingdom', phone: '44' },
    { code: 'GD', label: 'Grenada', phone: '1-473' },
    { code: 'GE', label: 'Georgia', phone: '995' },
    { code: 'GF', label: 'French Guiana', phone: '594' },
    { code: 'GG', label: 'Guernsey', phone: '44' },
    { code: 'GH', label: 'Ghana', phone: '233' },
    { code: 'GI', label: 'Gibraltar', phone: '350' },
    { code: 'GL', label: 'Greenland', phone: '299' },
    { code: 'GM', label: 'Gambia', phone: '220' },
    { code: 'GN', label: 'Guinea', phone: '224' },
    { code: 'GP', label: 'Guadeloupe', phone: '590' },
    { code: 'GQ', label: 'Equatorial Guinea', phone: '240' },
    { code: 'GR', label: 'Greece', phone: '30' },
    {
      code: 'GS',
      label: 'South Georgia and the South Sandwich Islands',
      phone: '500',
    },
    { code: 'GT', label: 'Guatemala', phone: '502' },
    { code: 'GU', label: 'Guam', phone: '1-671' },
    { code: 'GW', label: 'Guinea-Bissau', phone: '245' },
    { code: 'GY', label: 'Guyana', phone: '592' },
    { code: 'HK', label: 'Hong Kong', phone: '852' },
    {
      code: 'HM',
      label: 'Heard Island and McDonald Islands',
      phone: '672',
    },
    { code: 'HN', label: 'Honduras', phone: '504' },
    { code: 'HR', label: 'Croatia', phone: '385' },
    { code: 'HT', label: 'Haiti', phone: '509' },
    { code: 'HU', label: 'Hungary', phone: '36' },
    { code: 'ID', label: 'Indonesia', phone: '62' },
    { code: 'IE', label: 'Ireland', phone: '353' },
    { code: 'IL', label: 'Israel', phone: '972' },
    { code: 'IM', label: 'Isle of Man', phone: '44' },
    { code: 'IN', label: 'India', phone: '91' },
    {
      code: 'IO',
      label: 'British Indian Ocean Territory',
      phone: '246',
    },
    { code: 'IQ', label: 'Iraq', phone: '964' },
    {
      code: 'IR',
      label: 'Iran, Islamic Republic of',
      phone: '98',
    },
    { code: 'IS', label: 'Iceland', phone: '354' },
    { code: 'IT', label: 'Italy', phone: '39' },
    { code: 'JE', label: 'Jersey', phone: '44' },
    { code: 'JM', label: 'Jamaica', phone: '1-876' },
    { code: 'JO', label: 'Jordan', phone: '962' },
    {
      code: 'JP',
      label: 'Japan',
      phone: '81',
      suggested: true,
    },
    { code: 'KE', label: 'Kenya', phone: '254' },
    { code: 'KG', label: 'Kyrgyzstan', phone: '996' },
    { code: 'KH', label: 'Cambodia', phone: '855' },
    { code: 'KI', label: 'Kiribati', phone: '686' },
    { code: 'KM', label: 'Comoros', phone: '269' },
    {
      code: 'KN',
      label: 'Saint Kitts and Nevis',
      phone: '1-869',
    },
    {
      code: 'KP',
      label: "Korea, Democratic People's Republic of",
      phone: '850',
    },
    { code: 'KR', label: 'Korea, Republic of', phone: '82' },
    { code: 'KW', label: 'Kuwait', phone: '965' },
    { code: 'KY', label: 'Cayman Islands', phone: '1-345' },
    { code: 'KZ', label: 'Kazakhstan', phone: '7' },
    {
      code: 'LA',
      label: "Lao People's Democratic Republic",
      phone: '856',
    },
    { code: 'LB', label: 'Lebanon', phone: '961' },
    { code: 'LC', label: 'Saint Lucia', phone: '1-758' },
    { code: 'LI', label: 'Liechtenstein', phone: '423' },
    { code: 'LK', label: 'Sri Lanka', phone: '94' },
    { code: 'LR', label: 'Liberia', phone: '231' },
    { code: 'LS', label: 'Lesotho', phone: '266' },
    { code: 'LT', label: 'Lithuania', phone: '370' },
    { code: 'LU', label: 'Luxembourg', phone: '352' },
    { code: 'LV', label: 'Latvia', phone: '371' },
    { code: 'LY', label: 'Libya', phone: '218' },
    { code: 'MA', label: 'Morocco', phone: '212' },
    { code: 'MC', label: 'Monaco', phone: '377' },
    {
      code: 'MD',
      label: 'Moldova, Republic of',
      phone: '373',
    },
    { code: 'ME', label: 'Montenegro', phone: '382' },
    {
      code: 'MF',
      label: 'Saint Martin (French part)',
      phone: '590',
    },
    { code: 'MG', label: 'Madagascar', phone: '261' },
    { code: 'MH', label: 'Marshall Islands', phone: '692' },
    {
      code: 'MK',
      label: 'Macedonia, the Former Yugoslav Republic of',
      phone: '389',
    },
    { code: 'ML', label: 'Mali', phone: '223' },
    { code: 'MM', label: 'Myanmar', phone: '95' },
    { code: 'MN', label: 'Mongolia', phone: '976' },
    { code: 'MO', label: 'Macao', phone: '853' },
    {
      code: 'MP',
      label: 'Northern Mariana Islands',
      phone: '1-670',
    },
    { code: 'MQ', label: 'Martinique', phone: '596' },
    { code: 'MR', label: 'Mauritania', phone: '222' },
    { code: 'MS', label: 'Montserrat', phone: '1-664' },
    { code: 'MT', label: 'Malta', phone: '356' },
    { code: 'MU', label: 'Mauritius', phone: '230' },
    { code: 'MV', label: 'Maldives', phone: '960' },
    { code: 'MW', label: 'Malawi', phone: '265' },
    { code: 'MX', label: 'Mexico', phone: '52' },
    { code: 'MY', label: 'Malaysia', phone: '60' },
    { code: 'MZ', label: 'Mozambique', phone: '258' },
    { code: 'NA', label: 'Namibia', phone: '264' },
    { code: 'NC', label: 'New Caledonia', phone: '687' },
    { code: 'NE', label: 'Niger', phone: '227' },
    { code: 'NF', label: 'Norfolk Island', phone: '672' },
    { code: 'NG', label: 'Nigeria', phone: '234' },
    { code: 'NI', label: 'Nicaragua', phone: '505' },
    { code: 'NL', label: 'Netherlands', phone: '31' },
    { code: 'NO', label: 'Norway', phone: '47' },
    { code: 'NP', label: 'Nepal', phone: '977' },
    { code: 'NR', label: 'Nauru', phone: '674' },
    { code: 'NU', label: 'Niue', phone: '683' },
    { code: 'NZ', label: 'New Zealand', phone: '64' },
    { code: 'OM', label: 'Oman', phone: '968' },
    { code: 'PA', label: 'Panama', phone: '507' },
    { code: 'PE', label: 'Peru', phone: '51' },
    { code: 'PF', label: 'French Polynesia', phone: '689' },
    { code: 'PG', label: 'Papua New Guinea', phone: '675' },
    { code: 'PH', label: 'Philippines', phone: '63' },
    { code: 'PK', label: 'Pakistan', phone: '92' },
    { code: 'PL', label: 'Poland', phone: '48' },
    {
      code: 'PM',
      label: 'Saint Pierre and Miquelon',
      phone: '508',
    },
    { code: 'PN', label: 'Pitcairn', phone: '870' },
    { code: 'PR', label: 'Puerto Rico', phone: '1' },
    {
      code: 'PS',
      label: 'Palestine, State of',
      phone: '970',
    },
    { code: 'PT', label: 'Portugal', phone: '351' },
    { code: 'PW', label: 'Palau', phone: '680' },
    { code: 'PY', label: 'Paraguay', phone: '595' },
    { code: 'QA', label: 'Qatar', phone: '974' },
    { code: 'RE', label: 'Reunion', phone: '262' },
    { code: 'RO', label: 'Romania', phone: '40' },
    { code: 'RS', label: 'Serbia', phone: '381' },
    { code: 'RU', label: 'Russian Federation', phone: '7' },
    { code: 'RW', label: 'Rwanda', phone: '250' },
    { code: 'SA', label: 'Saudi Arabia', phone: '966' },
    { code: 'SB', label: 'Solomon Islands', phone: '677' },
    { code: 'SC', label: 'Seychelles', phone: '248' },
    { code: 'SD', label: 'Sudan', phone: '249' },
    { code: 'SE', label: 'Sweden', phone: '46' },
    { code: 'SG', label: 'Singapore', phone: '65' },
    { code: 'SH', label: 'Saint Helena', phone: '290' },
    { code: 'SI', label: 'Slovenia', phone: '386' },
    {
      code: 'SJ',
      label: 'Svalbard and Jan Mayen',
      phone: '47',
    },
    { code: 'SK', label: 'Slovakia', phone: '421' },
    { code: 'SL', label: 'Sierra Leone', phone: '232' },
    { code: 'SM', label: 'San Marino', phone: '378' },
    { code: 'SN', label: 'Senegal', phone: '221' },
    { code: 'SO', label: 'Somalia', phone: '252' },
    { code: 'SR', label: 'Suriname', phone: '597' },
    { code: 'SS', label: 'South Sudan', phone: '211' },
    {
      code: 'ST',
      label: 'Sao Tome and Principe',
      phone: '239',
    },
    { code: 'SV', label: 'El Salvador', phone: '503' },
    {
      code: 'SX',
      label: 'Sint Maarten (Dutch part)',
      phone: '1-721',
    },
    {
      code: 'SY',
      label: 'Syrian Arab Republic',
      phone: '963',
    },
    { code: 'SZ', label: 'Swaziland', phone: '268' },
    {
      code: 'TC',
      label: 'Turks and Caicos Islands',
      phone: '1-649',
    },
    { code: 'TD', label: 'Chad', phone: '235' },
    {
      code: 'TF',
      label: 'French Southern Territories',
      phone: '262',
    },
    { code: 'TG', label: 'Togo', phone: '228' },
    { code: 'TH', label: 'Thailand', phone: '66' },
    { code: 'TJ', label: 'Tajikistan', phone: '992' },
    { code: 'TK', label: 'Tokelau', phone: '690' },
    { code: 'TL', label: 'Timor-Leste', phone: '670' },
    { code: 'TM', label: 'Turkmenistan', phone: '993' },
    { code: 'TN', label: 'Tunisia', phone: '216' },
    { code: 'TO', label: 'Tonga', phone: '676' },
    { code: 'TR', label: 'Turkey', phone: '90' },
    {
      code: 'TT',
      label: 'Trinidad and Tobago',
      phone: '1-868',
    },
    { code: 'TV', label: 'Tuvalu', phone: '688' },
    {
      code: 'TW',
      label: 'Taiwan',
      phone: '886',
    },
    {
      code: 'TZ',
      label: 'United Republic of Tanzania',
      phone: '255',
    },
    { code: 'UA', label: 'Ukraine', phone: '380' },
    { code: 'UG', label: 'Uganda', phone: '256' },
    {
      code: 'US',
      label: 'United States',
      phone: '1',
      suggested: true,
    },
    { code: 'UY', label: 'Uruguay', phone: '598' },
    { code: 'UZ', label: 'Uzbekistan', phone: '998' },
    {
      code: 'VA',
      label: 'Holy See (Vatican City State)',
      phone: '379',
    },
    {
      code: 'VC',
      label: 'Saint Vincent and the Grenadines',
      phone: '1-784',
    },
    { code: 'VE', label: 'Venezuela', phone: '58' },
    {
      code: 'VG',
      label: 'British Virgin Islands',
      phone: '1-284',
    },
    {
      code: 'VI',
      label: 'US Virgin Islands',
      phone: '1-340',
    },
    { code: 'VN', label: 'Vietnam', phone: '84' },
    { code: 'VU', label: 'Vanuatu', phone: '678' },
    { code: 'WF', label: 'Wallis and Futuna', phone: '681' },
    { code: 'WS', label: 'Samoa', phone: '685' },
    { code: 'XK', label: 'Kosovo', phone: '383' },
    { code: 'YE', label: 'Yemen', phone: '967' },
    { code: 'YT', label: 'Mayotte', phone: '262' },
    { code: 'ZA', label: 'South Africa', phone: '27' },
    { code: 'ZM', label: 'Zambia', phone: '260' },
    { code: 'ZW', label: 'Zimbabwe', phone: '263' },
];