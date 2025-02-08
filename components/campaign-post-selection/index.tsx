import { TextField } from "@mui/material";
import Autocomplete from '@mui/material/Autocomplete';
import { Box } from "@mui/material";
import { CHANNEL_CREATE_ROUTE, COUNTRIES, POST_CHANNEL_ROUTE } from "const";
import { useEffect, useState } from "react";
import axios from "axios";
import { truncate } from "utils/truncate";

export interface ChannelType {
    code: string;
    label: string;
}

export interface PostType {
    code: string;
    label: string;
}

const CHANNELS: readonly ChannelType[] = [
    {code: 'FB', label: 'Facebook'},
    {code: 'IG', label: 'Instagram'},
    {code: 'TW', label: 'Twitter'},
    {code: 'LI', label: 'LinkedIn'},
    {code: 'TI', label: 'TikTok'},
    {code: 'SC', label: 'Snapchat'},
    {code: 'YT', label: 'YouTube'},
]

const POSTS: readonly PostType[] = [
    {code: 'FB', label: 'Facebook'},
    {code: 'IG', label: 'Instagram'},
    {code: 'TW', label: 'Twitter'},
    {code: 'LI', label: 'LinkedIn'},
    {code: 'TI', label: 'TikTok'},
    {code: 'SC', label: 'Snapchat'},
    {code: 'YT', label: 'YouTube'},
]

export default function CampaignPostSelection({post, onPostChange, channel, onChannelChange, myAddress, 
    channels, posts }
     : {post: any, onPostChange: (value: any) => void, channel: any, onChannelChange: (value: any) => void, myAddress: string, 
        channels: any[], posts: any[] }) {

    const [channelInput, setChannelInput] = useState('');
    //const [channel, setChannel] = useState<any>(null);
   // const [channels, setChannels] = useState<any[]>([{code: 'LOADING', label: 'Loading Channels...'}])
   // const [posts, setPosts] = useState<any[]>([{code: 'LOADING', label: 'Loading Posts...'}])
    const [postInput, setPostInput] = useState('');
    //const [post, setPost] = useState<any>(null);

    // useEffect(() => {
    //     axios.post('/api/channel/getAllByAddress', {
    //         myAddress: myAddress
    //     })
    //     .then(response => {
    //        // console.log('in useEffect ', response.data);
    //         let data = response.data;
    //         //console.log('get channels ', response.data);
    //         if (data && data.length > 0) {
    //             let items: any[] = [];
    //             data.forEach((item: any) => {
    //                 item.label = item.channel_name;
    //                 item.code = item.channel_id;
    //                 items.push(item);
    //             });
    //             onChannelsChange(items);
    //         } else {
    //             onChannelsChange([{code: 'NA', label: 'No channels found'}])
    //         }
    //     })
    //     .catch(error => {
    //         console.error('Error fetching posts:', error);
    //     });
    // }, []);

    // useEffect(() => {
    //     axios.post('/api/post/getAllByAddressAndChannel', {
    //         owner: myAddress,
    //         channel_event_id: channel?.event_id
    //     })
    //     .then(response => {
    //         //console.log('in useEffect ', response.data);
    //         let data = response.data;
    //         let items: any[] = [];
    //         if (data && data.length > 0) {
    //             data.forEach((item: any) => {
    //                 JSON.parse(item.content, (key, value) => {
    //                    //console.log('key ', key, ' value ', value)
    //                     if (key === 'message') {
    //                         item.label = value ? truncate(value, 40) : 'No message';
    //                     }
    //                 })
    //                 item.code = item.event_id;
    //                 items.push(item);
    //             });
    //             setPosts(items);
    //         } else {
    //             setPosts([{code: 'NA', label: 'No posts found'}])
    //         }
    //     })
    //     .catch(error => {
    //         console.error('Error fetching posts:', error);
    //     });
    // }, [channel]);

    const handleChannelChange = (e: any, value: any) => {
        if (value) {    
            //setChannel(value);
            console.log('in handleChannelChange', value);
        } else {
            //setChannel(null);
            console.log('in handleChannelChange no value');
        }
        onChannelChange(value);
       
    }

    const handleChannelInputChange = (e: any, value: any) => {
        setChannelInput(value);
       // console.log('in handleChannelInputChange ' + value)
    }


    const handlePostSelectionChange = (e: any, value: any) => {
        if (value) {
            //setPost(value);
            //console.log('in handlePostSelectionChange', value);
        } else {
           // setPost(null);
           // console.log('in handlePostSelectionChange no value');
        }
        onPostChange(value);
        
    }

    const handlePostInputChange = (e: any, value: any) => {
        // if (value) {
        //     setPostInput(value);
        //     console.log('in handlePostInputChange ' + value)
        // } else {
        //     setPostInput('');
        //     console.log('in handlePostInputChange no value')
        // }
        setPostInput(value);
       // console.log('in handlePostInputChange ' + value)

    }

    const handleCreateChannel = () => {
        window.location.replace(`${CHANNEL_CREATE_ROUTE}`)
    }

    const handleCreatePost = () => {
        console.log('in handleCreatePost')
        window.location.replace(`${POST_CHANNEL_ROUTE}/${channel?.event_id}/${channel?.owner}/${myAddress}`)
    }

    return (
        <div className="px-2 pb-4">
            <div>
                {/* <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex"> */}
                        <div className="text-violet-950 text-sm font-normal font-default">Channel<span className='text-red-600 mx-1'>*</span></div>
                    {/* </div> */}
                    {/* <div className='text-red-600'>*</div> */}
                {/* </div> */}
                {/* {channel} */}
                <Autocomplete
                    id="channel-select"
                    sx={{
                        width: '100%',
                        borderRadius: 3,
                        padding: 1,
                        backgroundColor: 'rgba(130.69, 130.69, 130.69, 0.30)',
                        outline: 'none',
                        '& .MuiInput-underline:before': {
                            borderBottom: 'none'
                        },
                        '& .MuiInput-underline:after': {
                            borderBottom: 'none'  
                        },
                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                            borderBottom: 'none'
                        }
                    }}
                    value={channel}
                    onChange={handleChannelChange}
                    inputValue={channelInput}
                    onInputChange={handleChannelInputChange}
                    options={channels}
                    autoHighlight
                    getOptionLabel={(option) =>  option?.label || ''}
                    renderOption={(props, option) => {
                        const { key, ...optionProps } = props;
                        //console.log('in renderOption', key);
                        return (
                        <Box
                            key={key}
                            component="li"
                            sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                            {...optionProps}
                        >
                            {option.label}
                        </Box>
                        );
                    }}
                    renderInput={(params) => (
                        <TextField
                        {...params}
                        // label="Choose a country"
                        slotProps={{
                            htmlInput: {
                            ...params.inputProps,
                            autoComplete: 'new-password', // disable autocomplete and autofill
                            },
                        }}
                        variant="standard"
                        />
                    )}
                />
                <div className="mt-2 text-sky text-sm font-default font-bold 
                underline-offset-1 hover:underline hover:cursor-pointer" 
                onClick={handleCreateChannel}>Create a channel</div>  
            </div>
            <div className="mt-2">
                {/* <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex"> */}
                        <div className="text-violet-950 text-sm font-normal font-default">Post<span className='text-red-600 mx-1'>*</span></div>
                    {/* </div>
                </div> */}
                <Autocomplete
                    id="post-select"
                    sx={{
                        width: '100%',
                        borderRadius: 3,
                        padding: 1,
                        backgroundColor: 'rgba(130.69, 130.69, 130.69, 0.30)',
                        outline: 'none',
                        '& .MuiInput-underline:before': {
                            borderBottom: 'none'
                        },
                        '& .MuiInput-underline:after': {
                            borderBottom: 'none'  
                        },
                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                            borderBottom: 'none'
                        }
                    }}
                    value={post}
                    onChange={handlePostSelectionChange}
                    inputValue={postInput}
                    onInputChange={handlePostInputChange}
                    options={posts}
                    autoHighlight
                    getOptionLabel={(option) => option?.label || ''}
                    renderOption={(props, option) => {
                        const { key, ...optionProps } = props;
                        return (
                            <Box
                                key={key}
                                component="li"
                                sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                {...optionProps}
                            >
                                {option.label}
                            </Box>
                        );
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            // label="Choose a country"
                            slotProps={{
                                htmlInput: {
                                ...params.inputProps,
                                autoComplete: 'new-password', // disable autocomplete and autofill
                                },
                            }}
                            variant="standard"
                        />
                    )}
                />
                {channel && <div className="mt-2 text-sky text-sm font-default font-bold 
                underline-offset-1 hover:underline hover:cursor-pointer" 
                onClick={handleCreatePost}>Create a post</div>}  
            </div>
        </div>
    )
}   