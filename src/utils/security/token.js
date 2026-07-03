import jwt from 'jsonwebtoken'
import userModel from '../../DB/models/admin.model.js'
import  {appConfig}  from '../../../config/config.service.js'
import * as dbService from '../../DB/db.service.js'

export const tokenTypes = {
    access: 'access',
    refresh: 'refresh'
}
export const userRoles = {
    user: 'user',
    admin: 'admin'
}

export const generateToken = ({ payload = "", signature = appConfig.tokenSignature, options = {} } = {}) => {
    const token = jwt.sign(payload, signature, options)
    return token
}
export const verifyToken = ({ token = "", signature = appConfig.tokenSignature } = {}) => {
    try {
        const decoded = jwt.verify(token, signature); 
        return decoded;
    } catch (error) {
        throw new Error("Invalid or expired token"); 
    }
};

export const decodeToken = async ({ authorization = "", tokenType = tokenTypes.access,next } = {}) => {
    if (!authorization) {
        return next(new Error('Missing token', { cause: 401 }))
    }

    const decoded = verifyToken({ token:authorization, signature: appConfig.tokenSignature });
    
    if (!decoded?.id) {
    return next(new Error('Invalid token payload', { cause: 401 }))
    }

    const user = await dbService.findOne({
        model:userModel,
        filter:{_id:decoded.id},
        select:"-password"
    })
    
    if (!user) {
    return next(new Error('Invalid user', { cause: 404 })) 
    }

    if (user.changeCredentialTime?.getTime() >= decoded.iat * 1000) {
        return next(new Error('Invalid credentials', { cause: 403 }))
    }
    return user; 
    
}
