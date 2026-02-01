import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:8000',
    withCredentials: true
})

let isRefreshing = false

let failedQueue: {
    resolve: (token: string) => void
    reject: (error: any) => void
}[] = []

const processQueue = (error: any, token: string | null) => {
    failedQueue.forEach(p => {
        if (error) p.reject(error)
        else p.resolve(token!)
    })
    failedQueue = []
}

api.interceptors.request.use(config => {
    const tokenData = JSON.parse(localStorage.getItem('tokenData') || '{}');
    const token = tokenData.access_token;
    const authHeaders = token ? { 'Authorization': `Bearer ${token}` } : {};
    console.log('Authorization', authHeaders);

    Object.assign(config.headers, authHeaders);
    return config;
});

api.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config

        if (error.response?.status !== 401) {
            return Promise.reject(error)
        }

        // Prevent infinite loop
        if (originalRequest.url?.includes('/auth/refresh')) {
            localStorage.removeItem('tokenData');
            localStorage.removeItem('user');
            window.location.href = '/auth'
            return Promise.reject(error)
        }

        if (originalRequest._retry) {
            return Promise.reject(error)
        }

        // Wait if refresh is in progress
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({
                    resolve: (token: string) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`
                        resolve(api(originalRequest))
                    },
                    reject
                })
            })
        }

        originalRequest._retry = true
        isRefreshing = true

        try {
            const tokenData = JSON.parse(localStorage.getItem('tokenData') || '{}');
            const { data } = await api.post('/auth/refresh', {refresh_token: tokenData.refresh_token})
            localStorage.setItem('tokenData', JSON.stringify(data));

            const newAccessToken = data.access_token
            console.log('newAccessToken');
            console.log('newAccessToken', newAccessToken);

            api.defaults.headers.Authorization =
                `Bearer ${newAccessToken}`

            processQueue(null, newAccessToken)

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`

            return api(originalRequest)

        } catch (err) {
            processQueue(err, null)
            window.location.href = '/auth'
            return Promise.reject(err)

        } finally {
            isRefreshing = false
        }
    }
)

export default api