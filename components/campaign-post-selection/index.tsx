import { TextField } from "@mui/material";
import Autocomplete from '@mui/material/Autocomplete';
import { Box } from "@mui/material";
import { COUNTRIES } from "const";
import { useState } from "react";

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

export default function CampaignPostSelection({onPostChange, onChannelChange}
     : {onPostChange: (value: any) => void, onChannelChange: (value: any) => void}) {

    const [channelInput, setChannelInput] = useState('');
    const [channel, setChannel] = useState<any>(null);
    const [postInput, setPostInput] = useState('');
    const [post, setPost] = useState<any>(null);

    const handleChannelChange = (e: any, value: any) => {
        if (value) {    
            setChannel(value);
            console.log('in handleChannelChange', value);
        } else {
            setChannel(null);
            console.log('in handleChannelChange no value');
        }
        onChannelChange(value);
       
    }

    const handleChannelInputChange = (e: any, value: any) => {
        setChannelInput(value);
        console.log('in handleChannelInputChange ' + value)
    }


    const handlePostSelectionChange = (e: any, value: any) => {
        if (value) {
            setPost(value);
            console.log('in handlePostSelectionChange', value);
        } else {
            setPost(null);
            console.log('in handlePostSelectionChange no value');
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
        console.log('in handlePostInputChange ' + value)

    }

    return (
        <div className="px-2 pb-4">
            <div>
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-sm font-normal font-default">Channel<span className='text-red-600 mx-1'>*</span></div>
                    </div>
                    {/* <div className='text-red-600'>*</div> */}
                </div>
                {/* {channel} */}
                <Autocomplete
                    id="channel-select"
                    sx={{
                        width: '100%',
                        borderRadius: 3,
                        padding: 1,
                        backgroundColor: 'rgb(113 113 122 / 0.3)',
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
                    options={CHANNELS}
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
            </div>
            <div className="mt-2">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-zinc-500 text-xs font-normal font-default">Post<span className='text-red-600 mx-1'>*</span></div>
                    </div>
                    {/* <div className='text-red-600'>*</div> */}
                </div>
                <Autocomplete
                    id="post-select"
                    sx={{
                        width: '100%',
                        borderRadius: 3,
                        padding: 1,
                        backgroundColor: 'rgb(113 113 122 / 0.3)',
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
                    options={POSTS}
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
            </div>
        </div>
    )
}   