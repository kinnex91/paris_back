import { Injectable } from "@nestjs/common";

@Injectable()
export class AuthMailGenerator{

    generateMailSendVerification(verificationUrl : string){

        return `
                    <div style="font-family: Arial, sans-serif; font-size: 16px; color: #333;">
                        
                        <!-- Bloc en français -->
                        <h3>Vérification de votre adresse email</h3>
                        <p>Bonjour,</p>
                        <p>Merci de vous être inscrit. Veuillez vérifier votre adresse email en cliquant sur le lien ci-dessous :</p>
                        <a href="${verificationUrl}" 
                           style="display: inline-block; background-color: #007bff; color: white; text-decoration: none; padding: 10px 15px; border-radius: 5px;">
                            Vérifier mon adresse email
                        </a>
                        <p>Si le bouton ne fonctionne pas, vous pouvez copier et coller le lien suivant dans votre navigateur :</p>
                        <p><a href="${verificationUrl}" style="color: #007bff;">${verificationUrl}</a></p>
                        
                        <hr style="margin: 20px 0;">
                        
                        <!-- Bloc en anglais -->
                        <h3>Email Verification</h3>
                        <p>Hello,</p>
                        <p>Thank you for signing up. Please verify your email address by clicking on the link below:</p>
                        <a href="${verificationUrl}" 
                           style="display: inline-block; background-color: #007bff; color: white; text-decoration: none; padding: 10px 15px; border-radius: 5px;">
                            Verify my email address
                        </a>
                        <p>If the button does not work, you can copy and paste the following link into your browser:</p>
                        <p><a href="${verificationUrl}" style="color: #007bff;">${verificationUrl}</a></p>
                        
                        <hr style="margin: 20px 0;">
                        
                        <!-- Note d'information -->
                        <p style="font-size: 12px; color: #888;">
                            Si vous n'avez pas demandé cette inscription, ignorez cet email.<br>
                            If you did not request this registration, please ignore this email.
                        </p>
                    </div>
                `

    }


    generateMailSendPasswordResetLink(verificationUrl : string){

        return `
                    <div style="font-family: Arial, sans-serif; font-size: 16px; color: #333;">
                        
                        <!-- Bloc en français -->
                        <h3>Password oublié</h3>
                        <p>Bonjour,</p>
                        <p>Vous avez cliquez sur password oublié sur le site www.betforfun.devforever.ovh, cliquez sur le lien ci-dessous pour régénrer un nouveau mot de passe :</p>
                        <a href="${verificationUrl}" 
                           style="display: inline-block; background-color: #007bff; color: white; text-decoration: none; padding: 10px 15px; border-radius: 5px;">
                            Régénrez mon mot de passe
                        </a>
                        <p>Si le bouton ne fonctionne pas, vous pouvez copier et coller le lien suivant dans votre navigateur :</p>
                        <p><a href="${verificationUrl}" style="color: #007bff;">${verificationUrl}</a></p>
                        <p>Si vous n'avez pas demandé la régénration de votre mot de passe, transférer cet email à admin@devforever.ovh :</p>

                        <hr style="margin: 20px 0;">
                        
                        <!-- Bloc en anglais -->
                        <h3>Forgot password</h3>
                        <p>Hello,</p>
                        <p>Hi, you have click on forgot password button on site www.betforfun.devforever.ovh by clicking on the link below to change your password:</p>
                        <a href="${verificationUrl}" 
                           style="display: inline-block; background-color: #007bff; color: white; text-decoration: none; padding: 10px 15px; border-radius: 5px;">
                            Verify my email address
                        </a>
                        <p>If the button does not work, you can copy and paste the following link into your browser:</p>
                        <p><a href="${verificationUrl}" style="color: #007bff;">${verificationUrl}</a></p>
                         <p>If you do not request that, Please forward this mail to admin@devforever.ovh :</p>
                        <hr style="margin: 20px 0;">
                        
                        <!-- Note d'information -->
                        <p style="font-size: 12px; color: #888;">
                            cet email est autogénérer, veuillez ne pas répondre.<br>
                            this mail is auto generated please do not answer.
                        </p>
                    </div>
                `

    }

}
