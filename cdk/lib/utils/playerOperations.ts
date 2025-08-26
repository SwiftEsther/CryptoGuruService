export const createPlayer = async (username: string) => {
    console.log(`Creating player ${username}`);
    return { username, status: "Player created successfully" };
}