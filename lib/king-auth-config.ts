import {betterAuth,type BetterAuthOptions} from 'better-auth';
import {username} from 'better-auth/plugins/username';
type Options={baseURL?:string;trustedOrigins?:string[];provision?:boolean;secure?:boolean};
// Persistent device login; browsers cap a cookie at 400 days. Usage renews it.
export const kingSessionLifetime=60*60*24*400;
export const kingSessionRenewalAge=60*60*24;
export function kingAuthOptions(database:BetterAuthOptions['database'],secret:string,options:Options={}):BetterAuthOptions{
  return {appName:'King Burger',database,secret,baseURL:options.baseURL,basePath:'/api/king/auth',trustedOrigins:options.trustedOrigins,
    emailAndPassword:{enabled:true,disableSignUp:!options.provision,autoSignIn:false,minPasswordLength:12,maxPasswordLength:128,revokeSessionsOnPasswordReset:true},
    user:{modelName:'king_auth_user'},account:{modelName:'king_auth_account'},verification:{modelName:'king_auth_verification'},
    session:{modelName:'king_auth_session',expiresIn:kingSessionLifetime,updateAge:kingSessionRenewalAge,cookieCache:{enabled:false}},
    rateLimit:{enabled:true,storage:'database',modelName:'king_auth_rate_limit',window:60,max:60,customRules:{'/sign-in/username':{window:60,max:5},'/sign-in/email':{window:60,max:5},'/change-password':{window:60,max:5}}},
    advanced:{cookiePrefix:'king-burguer',useSecureCookies:options.secure??true},
    plugins:[username({minUsernameLength:3,maxUsernameLength:40,
      usernameValidator:value=>value.toLowerCase()==='king burguer'||/^[a-zA-Z0-9_.]+$/.test(value)})]};
}
export function createKingAuth(database:BetterAuthOptions['database'],secret:string,options:Options={}){
  return betterAuth(kingAuthOptions(database,secret,options));
}
