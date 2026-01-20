import {

 useQuery,

 QueryClient,


} from "@tanstack/react-query";
import { useState } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';


export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 1000 * 60 * 5,
        },
    },
 });

 const fetchWeather=async(data)=>{

    if(data?.name?.trim()){
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(data.name)}&count=1&language=ru&format=json`);

        if(!geoRes.ok)
            throw new Error("Error fetch get coordinate");

        const geoData = await geoRes.json();

         const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${geoData.results[0].latitude}&longitude=${geoData.results[0].longitude}&current_weather=true`);

        if(!weatherRes.ok)
            throw new Error("Error fetch get weather");

        const weatherData = await weatherRes.json();

        return ({
            temperature: {
                value: weatherData?.current_weather.temperature, 
                unit: weatherData?.current_weather_units.temperature
            },

            windspeed: {
                value: weatherData?.current_weather.windspeed, 
                unit: weatherData?.current_weather_units.windspeed
            },

            weathercode: weatherData?.current_weather.weathercode,

            time: weatherData?.current_weather.time
        });

    }else if(data?.latitude && data?.longitude){
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${data.latitude}&longitude=${data.longitude}&current_weather=true`);

        if(!weatherRes.ok)
            throw new Error("Error fetch get weather");

        const weatherData = await weatherRes.json();

        return ({
            temperature: {
                value: weatherData?.current_weather.temperature, 
                unit: weatherData?.current_weather_units.temperature
            },

            windspeed: {
                value: weatherData?.current_weather.windspeed, 
                unit: weatherData?.current_weather_units.windspeed
            },

            weathercode: weatherData?.current_weather.weathercode,
            
            time: weatherData?.current_weather.time
        });
    }

    throw new Error("Error fetch invalid value");
 }

export function WeatherForm(){
    const [dataInput,setDataInput] = useState({
        name: '',
        latitude: '',
        longitude: '',
    });
    const [styleValue,setStyleValue] = useState("city");
    const [searchParams,setSearchParams] = useState(null);

    const hasName = !!dataInput.name?.trim();
    const hasCoords = dataInput.latitude && dataInput.longitude;
    const isValid = Boolean(hasName || hasCoords);

    const {data, isLoading, isError, error} = useQuery({
        queryKey: ["weather", searchParams],
        queryFn: ()=> fetchWeather(searchParams),
        enabled: !!searchParams,
        retry: false
    });

    const handleSetStyleValue=()=>{
        setStyleValue(prev=> prev === "coordinate" ?"city":"coordinate");
        setDataInput({ name: '', latitude: '', longitude: '' });
    }

    const handleSearch=()=>{
        setSearchParams({...dataInput});
        setDataInput({ name: '', latitude: '', longitude: '' });
    }

    const weatherCodeToText = (code) =>{
        if(code === 0) return "Clear sky";
        if(code >= 1 && code <= 3) return "Partly cloudy";
        if(code >= 45 && code <=48) return "Fog";
        if(code >= 51 && code <=55) return "Drizzle";
        if(code >= 61 && code <= 67) return "Rain";
        if(code >= 71 && code <= 77) return "Snow";
        if(code >= 95) return "Thunderstorm";
        return "Unknown";
    }

    return(
    <form className="container d-grid gap-2 col-6"  onSubmit={(e)=>e.preventDefault()}>
        <h3 style={{textAlign:'center'}}>Прогноз погоды</h3>
        <button className="btn btn-outline-dark" onClick={handleSetStyleValue}>{styleValue==='city'? "By City" : "By Coordinates"}</button>
        {styleValue==='city'? <>
            <input type="text" value={dataInput.name} onChange={(e)=>setDataInput(prev=>({...prev, name: e.target.value}))} placeholder="Enter city"/>

            </>
        :<>
            <input type="text" value={dataInput.latitude} onChange={(e)=>setDataInput(prev=>({...prev, latitude: e.target.value}))}  placeholder="Enter latitude"/>
            <input type="text" value={dataInput.longitude} onChange={(e)=>setDataInput(prev=>({...prev, longitude: e.target.value}))} placeholder="Enter longitude"/>
        </>}
        <button className="btn btn-dark" onClick={handleSearch} disabled={!isValid}>Search</button>
        {isLoading && <p>Загрузка...</p>}
        {isError && (<p>
            {error?.message || "Произошла ошибка"}
        </p>)}
        {data?.time && (<div className="card text-center mt-4 d-grid gap-2">
            <h3 className="fs-4">{searchParams.name ? searchParams.name : searchParams.latitude + ' ' + searchParams.longitude}</h3>
            <h1 className="card-title text-danger fs-1">{data?.temperature.value}{data?.temperature.unit}</h1>
            <div className="card-text d-flex">

            <div className="col-6 text-primary">Window Speed: <strong>{data?.windspeed.value}{data?.windspeed.unit}</strong></div>
            <div className="col-5 text-primary">Condition: <strong>{weatherCodeToText(Number(data?.weathercode))}</strong></div>
            </div>
            <p className="text-muted small">{data?.time}</p>
        </div>)}
    </form>
    )
}

