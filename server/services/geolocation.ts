import axios from 'axios';

const fields = 'status,message,continent,continentCode,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,asname,mobile,proxy,hosting,query';

export async function getGeolocation(ip: string, language: 'es' | 'en') {
    const response = await axios.get(`http://ip-api.com/json/${encodeURIComponent(ip)}`, {
        params: { lang: language, fields },
        timeout: 8000,
    });

    if (response.data.status === 'fail') {
        throw new Error(response.data.message || 'IP-API could not resolve this address');
    }

    return response.data;
}
