import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
 

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    let licenseTotal = 0
    let memberTotal = 0
    let todayLicenseIncrease = 0
    let todayLicenseDecrease = 0
    let todayMemberIncrease = 0
    let todayMemberDecrease = 0
    
    let licenseTokenPrice = request.body.licenseTokenPrice
    let licenseUSDPrice = request.body.licenseUSDPrice
    
    let channel = request.body.channel
    //console.log('in overviewKV channel ' + JSON.stringify(channel))
    let todayValue: any = await kvclient.get(`${todayStr}:${channel}:license:total`);
    let yesterdayValue: any = await kvclient.get(`${yesterdayStr}:${channel}:license:total`);
    //console.log('in overviewKV today ' + JSON.stringify(todayValue))
    //console.log('in overviewKV yesterday ' + JSON.stringify(yesterdayValue))
    if (todayValue) {
            if (todayValue.licenseTotal > 0) {  
                licenseTotal = todayValue.licenseTotal - 1
                todayLicenseDecrease = todayValue.todayLicenseDecrease + 1
            } else {
                licenseTotal = 0
                todayLicenseDecrease = todayValue.todayLicenseDecrease
            }
            memberTotal = todayValue.memberTotal
            todayLicenseIncrease = todayValue.todayLicenseIncrease
            todayMemberIncrease = todayValue.todayMemberIncrease
            todayMemberDecrease = todayValue.todayMemberDecrease
    } else {
        if (yesterdayValue) {
            if (yesterdayValue.licenseTotal > 0) {
                licenseTotal = yesterdayValue.licenseTotal - 1
                todayLicenseDecrease = yesterdayValue.todayLicenseDecrease + 1
            } else {
                licenseTotal = 0
                todayLicenseDecrease = yesterdayValue.todayLicenseDecrease
            }
            memberTotal = yesterdayValue.memberTotal
            todayLicenseIncrease = yesterdayValue.todayLicenseIncrease
            todayMemberIncrease = yesterdayValue.todayMemberIncrease
            todayMemberDecrease = yesterdayValue.todayMemberDecrease
        } 
    }
    //console.log('in overviewKV licenseTotal ' + licenseTotal)
    await kvclient.set(`${todayStr}:${channel}:license:total`, {licenseTotal, licenseTokenPrice, licenseUSDPrice, todayLicenseIncrease, todayLicenseDecrease});
 
    return response.status(200).json({licenseTotal, licenseTokenPrice, licenseUSDPrice, todayLicenseIncrease, todayLicenseDecrease });
}
