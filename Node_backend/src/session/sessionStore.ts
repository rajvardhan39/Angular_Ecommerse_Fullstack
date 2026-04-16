type Session={
    userId:number;
    role:string;
};

export const sessionStore = new Map<string,Session>();