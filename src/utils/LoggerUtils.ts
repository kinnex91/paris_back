// src/utils/LoggerUtils.ts

import { Injectable } from "@nestjs/common";

@Injectable()
export class LoggerUtils {
    /**
     * Retourne le nom complet de la méthode appelante au format "ClassName.methodName".
     * Utilise la pile d'appels pour identifier la méthode appelante.
     * @param context Le contexte de la classe (this).
     * @returns Le nom complet au format "ClassName.methodName".
     * ne pas appeler ça en dehors de cette classe car on recupere le [3] dans la stack
     */
    private  getCurrentMethodName(context: any): string {
        const className = context.constructor.name || 'UnknownClass';

        // Capture la pile d'appels
        const error = new Error();
        const stack = error.stack?.split('\n') || [];

        // Récupère la méthode appelante
        // Ligne 2 dans la pile correspond généralement à l'appelant (dépend des navigateurs/Node.js)
        const callerLine = stack[3] || '';
        const methodMatch = callerLine.match(/at (\w+\.\w+|\w+)/);

        // Extraire le nom de la méthode
        const methodName = methodMatch ? methodMatch[1] : 'UnknownMethod';

        return `${className}.${methodName}`;
    }

    getCurrentFormattedDateTime = (): string => {
        const now = new Date();

        const pad = (num: number): string => num.toString().padStart(2, '0');

        const year = now.getFullYear();
        const month = pad(now.getMonth() + 1); // Les mois commencent à 0
        const day = pad(now.getDate());

        const hours = pad(now.getHours());
        const minutes = pad(now.getMinutes());
        const seconds = pad(now.getSeconds());

        return `[${year}-${month}-${day} ${hours}:${minutes}:${seconds}]`;
    };

    logFinnestData(  context: any,logMsg: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[FINNESTDATA];[${this.getCurrentFormattedDateTime()}];[${this.getCurrentMethodName(context)}]  ${logMsg}`);
    }

    logFinnest(  context: any,logMsg: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[FINNEST];[${this.getCurrentFormattedDateTime()}];[${this.getCurrentMethodName(context)}]  ${logMsg}`);
    }


    logDebug( logMsg: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[DEBUG];[${this.getCurrentFormattedDateTime()}];;${logMsg}`);
    }

    logInfo( logMsg: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[INFO];[${this.getCurrentFormattedDateTime()}];;${logMsg}`);
    }

    logErreur( logMsg: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[ERROR];[${this.getCurrentFormattedDateTime()});;${logMsg}`);
    }


    logCritical( logMsg: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[CRITICAL];[${this.getCurrentFormattedDateTime()}];;${logMsg}`);
    }

    logFatal( logMsg: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[FATAL];${this.getCurrentFormattedDateTime()});;${logMsg}`);
    }


    logHacked( logMsg: string, clientIp: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[HACKED];;${this.getCurrentFormattedDateTime()};;${logMsg};[IP queried is ${clientIp}]`);
    }

    logHackedDebug( logMsg: string, clientIp: string){
        //In case of React Or TypeScrript faille in `` with $ and variable injected in parameters logMessage
        logMsg = logMsg.replace("$","€");
        console.log(`[HACKED-DEBUG];;${this.getCurrentFormattedDateTime()};;${logMsg};[IP queried is ${clientIp}]`);
    }

}
