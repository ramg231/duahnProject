import axios from 'axios';

// Reemplaza la variable de entorno con la URL deseada
//const VITE_API_URL = 'http://192.168.18.115:4001/api/';
const VITE_API_URL = 'http://localhost:4001/api/';

const duahnApi = axios.create({
    baseURL: VITE_API_URL
});

// Configurar interceptores.
duahnApi.interceptors.request.use(config => {
    config.headers = {
        ...config.headers,
        'x-token': localStorage.getItem('token')
         
    };
    return config;
});

export default duahnApi;
