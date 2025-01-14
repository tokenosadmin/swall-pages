
import { TextField } from "@mui/material";
import { useState } from "react";
import Autocomplete from '@mui/material/Autocomplete';
import { COUNTRIES } from "const";
import { Box } from "@mui/material";
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DemoContainer, DemoItem } from '@mui/x-date-pickers/internals/demo';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import moment, { Moment } from "moment";

export default function CampaignInformation({campaignName, onCampaignNameChange, country, onCountryChange, 
    campaignEndDate, onCampaignEndDateChange}
     : {campaignName: string, onCampaignNameChange: (value: string) => void, 
        country: any, onCountryChange: (value: any) => void, 
        campaignEndDate: Moment | null, onCampaignEndDateChange: (value: Moment | null) => void }) {

   // const [campaignName, setCampaignName] = useState<string>('');
    //const [campaignEndDate, setCampaignEndDate] = useState<Moment | null>(null);
   // const [country, setCountry] = useState<any>(null);
    const [inputValue, setInputValue] = useState<string>('');


    const handleCampaignNameChange = (e: any) => {
       // setCampaignName(e.target.value);
        onCampaignNameChange(e.target.value);
    }

    const handleCampaignEndDateChange = (newValue: any) => {
        console.log('in campaign end date change', moment(newValue).format('MM/DD/YYYY'));
        //setCampaignEndDate(newValue);
        onCampaignEndDateChange(newValue);
    }

    const handleCountryChange = (event: any, newValue: any) => {
        if (newValue) {
            //setCountry(newValue);
            //console.log('in handleSelectChange ' + (newValue.code))
        } else {
            //setCountry(null);
            console.log('in handleSelectChange no value')
        }
        onCountryChange(newValue);
    }

    const handleCountryInputChange = (event: any, newInputValue: string) => {
        console.log('in handleInputChange ' + newInputValue)
        setInputValue(newInputValue)
        //onInputValueChange(newInputValue)
    }

    return (
        <div className="px-2 pb-4">
            <div className="flex-col justify-start items-start inline-flex w-full">
                <div className="text-violet-950 text-sm font-normal font-default">Campaign Name <span className='text-red-600'>*</span> (Max 50 Characters)</div>
                <input value={campaignName} onChange={handleCampaignNameChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter campaign name'>
                </input>
            </div>
            <div className="flex flex-col gap-y-1 w-full mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">Campaign End Date <span className='text-red-600'>*</span></div>
                <div>
                    <LocalizationProvider dateAdapter={AdapterMoment}>
                        {/* <DemoItem> */}
                            <DatePicker 
                            format="MM/DD/YYYY"
                            value={campaignEndDate}
                            onChange={handleCampaignEndDateChange}
                            slotProps={{
                                textField: {
                                    sx: {
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            border: 'none'
                                        },
                                        width: '100%',
                                        backgroundColor: 'rgba(130.69, 130.69, 130.69, 0.30)',
                                        borderRadius: 3,
                                    }
                                }
                            }}
                        />
                        {/* </DemoItem> */}
                    </LocalizationProvider>
                </div>
            </div>
            <div className="mt-2">
                 <div className="text-violet-950 text-sm font-normal font-default">Geo Targeting</div>
                <Autocomplete
                    id="country-select"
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
                    value={country}
                    onChange={handleCountryChange}
                    inputValue={inputValue}
                    onInputChange={handleCountryInputChange}
                    options={COUNTRIES}
                    autoHighlight
                    getOptionLabel={(option) => option.label}
                    renderOption={(props, option) => {
                        const { key, ...optionProps } = props;
                        return (
                        <Box
                            key={key}
                            component="li"
                            sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                            {...optionProps}
                        >
                            <img
                            loading="lazy"
                            width="20"
                            srcSet={`https://flagcdn.com/w40/${option.code.toLowerCase()}.png 2x`}
                            src={`https://flagcdn.com/w20/${option.code.toLowerCase()}.png`}
                            alt=""
                            />
                            {option.label}
                            {/* {option.label} ({option.code}) +{option.phone} */}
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