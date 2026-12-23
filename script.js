const cardContainer = document.getElementById("card-container");
const cards = document.getElementsByClassName("card");
const scoreBoard = document.getElementById("score-board");
const turnNavigation = document.getElementById("turn-navigation");
const gameOverWindow = document.getElementById("game-over-screen");

let flipIndex = [];
let isFliping = false;
const flipTime = .5 * 1000; // 500 milliseconds

const players = [{
    name: "Anurag",
    score: 0
    }, {
    name: "Abhinav",
    score: 0
}];

let gameResultObj = {
    gotWinner: false,
    message: ""
};

let playerTurnIndex = Math.floor(Math.random() * players.length);

const cardCount = players.length * 6;
let colors = [];

function sponScoreBoard(){
    turnNavigation.innerHTML = `${players[playerTurnIndex].name}'s Turn`
    for(let i = 0; i < players.length; i++){
        const div = document.createElement("div");
        div.innerHTML = `${players[i].name} : ${players[i].score}`
        div.classList.add("score-card");
        div.style.backgroundColor = `${colors[i + 1]}`
        scoreBoard.appendChild(div);
    }
}

function sponCards(){
    for (let i =0; i < cardCount; i++){
        const card = document.createElement("div");
        card.classList.add("card");
        card.classList.add("hidden")
        cardContainer.appendChild(card);
    };
}


function fetchColors(){
    fetch("color-code.txt").then((response) => response.text()).then((data) => {
        colors = data.split("\n");
        setRandomIdentity();
        sponScoreBoard();
    })
}

function suffle(arr){
    for(let i = arr.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr;
}

function setRandomIdentity(){
    let iterationCount = 0;
    let visibleInteger = Math.floor(Math.random() * colors.length);
    let randomInteger = suffle(Array.from({ length: cardCount }, (_, i) => i));
    const alreadyUsedInteger = [];
    while(randomInteger.length > 0){
        if(iterationCount >= 2 || alreadyUsedInteger.includes(randomInteger)){
            alreadyUsedInteger.push(visibleInteger);
            iterationCount = 0;
            visibleInteger = Math.floor(Math.random() * colors.length)
        }else{
            const i = randomInteger[0];
            randomInteger = randomInteger.slice(1);
            cards[i].textContent = `${visibleInteger}`;
            cards[i].style.backgroundColor = `${colors[visibleInteger]}`;
            cards[i].addEventListener("click", (e) => handleClickEvent(e, i))
            iterationCount = iterationCount + 1;
        };
    };
}

function nextPlayersTurn(){
    if(playerTurnIndex >= players.length - 1){
        playerTurnIndex = 0
    }else {
        playerTurnIndex += 1;
    };
    turnNavigation.innerHTML = `${players[playerTurnIndex].name}'s Turn`;
}

function setScore(){
    scoreBoard.innerHTML = "";
    players[playerTurnIndex].score += 1;
    for(let i = 0; i < players.length; i++){
        const div = document.createElement("div");
        div.innerHTML = `${players[i].name} : ${players[i].score}`
        div.classList.add("score-card");
        div.style.backgroundColor = `${colors[i + 1]}`
        scoreBoard.appendChild(div);
    }
}

function sortPlayerByScore(){
    for(let i = 0; i < players.length; i++){
        let maxI = i;
        for(let j = i; j < players.length; j++){
            if(players[maxI].score < players[j].score){
                maxI = j
            }
        }
        [players[maxI], players[i]] = [players[i], players[maxI]]
    }
}

function gameResult(){
    const winnerScore = players[0].score;

    for(let i = 1; i < players.length;  i++){
        if(players[i].score === winnerScore){
            if(gameResultObj.message == ""){
                gameResultObj.message += `Match Draw Between (${players[0].name}`
            }
            gameResultObj.message += ` ${players[i].name}`
        }else if(players[i].score < winnerScore){
            break;
        }
    }

    if(gameResultObj.message === ""){
        gameResultObj.gotWinner = true;
    }else{
        gameResultObj.gotWinner = false;
        gameResultObj.message += ")";
    }
}

function generateGameOverwindow(){
    if(gameResultObj.message !== ""){
        const gameResultMessage = document.createElement("p");
        gameResultMessage.innerHTML = gameResultObj.message;
        gameResultMessage.classList.add("game-result-message");
        gameOverWindow.appendChild(gameResultMessage);
    };

    const playerDisplayContainer = document.createElement("div");
    playerDisplayContainer.classList.add("player-display-container");

    for(let i = 0; i < players.length; i++){
        const playerCard = document.createElement("div");
        playerCard.classList.add("player-card");
        playerCard.style.backgroundColor = `${colors[i + 1]}`;
        playerCard.innerHTML = `<p>${players[i].name}${i == 0 && gameResultObj.gotWinner === true ? " - (Winner)": ''}</p> <p>${players[i].score}</p>`;
        playerDisplayContainer.appendChild(playerCard);
    };

    gameOverWindow.appendChild(playerDisplayContainer);
}

function gameOver(){
    const scoreCount = players.reduce((p1, p2) => p1.score + p2.score);

    if(scoreCount < (cardCount / 2)) return;
    cardContainer.style.display = "none";
    scoreBoard.style.display = "none";
    turnNavigation.style.display = "none";

    sortPlayerByScore();
    gameResult();
    generateGameOverwindow();
    gameOverWindow.style.display = "flex";
}

function handleClickEvent(e, i){
    if(isFliping === true) return;

    cards[i].classList.remove("hidden");
    flipIndex.push(i);

    setTimeout(() => {

        if(flipIndex.length === 2){
            if(cards[flipIndex[0]].innerHTML === cards[flipIndex[1]].innerHTML){
                cards[flipIndex[0]].style.visibility = "collapse";
                cards[flipIndex[1]].style.visibility = "collapse";
                setScore();
            }else{
                for(let index of flipIndex){
                    cards[index].classList.add("hidden");
                };
                nextPlayersTurn();
            }
            flipIndex = [];
            gameOver();
        }


        isFliping = false;
    }, flipTime);
}

async function main(){
    sponCards();
    fetchColors(); 
}

main();