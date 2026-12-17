const transitions = {
  MENU: ['PLAYING'],
  PLAYING: ['PAUSED', 'GAME_OVER', 'MENU'],
  PAUSED: ['PLAYING', 'MENU'],
  GAME_OVER: ['PLAYING', 'MENU']
};

export class StateMachine {
  constructor(initialState = 'MENU', onChange = () => {}) {
    this.current = initialState;
    this.onChange = onChange;
  }

  is(state) {
    return this.current === state;
  }

  transition(next) {
    if (!transitions[this.current]?.includes(next)) {
      throw new Error(`Invalid state transition: ${this.current} -> ${next}`);
    }
    const previous = this.current;
    this.current = next;
    this.onChange(next, previous);
  }
}
