import axios from 'axios'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'
import router from '@/router'

const baseURL = 'http://localhost:8080'
const instance = axios.create({
    baseURL,
    timeout: 10000
})
instance.interceptors.request.use(config => {
    const userStore = useUserStore()
    if (userStore.token) {
        config.headers.Authorization = `Bearer ${userStore.token}`
        return config
    }
}, err => {
    return Promise.reject(err)
}
)
instance.interceptors.request.use(res => {
    if (res.data.code === 0) {
        return res
    }
    ElMessage({ message: res.data.message || '服务异常', type: 'error' })
    return Promise.reject(res.data)
}, err => {
    ElMessage({ message: err.response.message || '服务异常', type: 'error' })
    if (err.response?.status === 401) {
        router.push('/login')
    }
    return Promise.reject(err)
})
export default instance