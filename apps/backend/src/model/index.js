// Os models do Sequelize e suas associações estão definidos em ../service/index.js
// (foi onde o time começou a desenvolver). Este arquivo só re-exporta tudo daqui
// para que imports feitos como '../model/index.js' (ex: seed.js) continuem funcionando
// e para respeitar a estrutura de pastas descrita no README.
export * from '../service/index.js';
