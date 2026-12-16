import { leagueClubCoaches } from './league-clubs.js';
import { restOfWorldCoaches } from './rest-of-world.js';
import { secondDivisionCoaches } from './second-division-clubs.js';
import { worldCupCoaches } from './world-cup-teams.js';

// Head-coach snapshot from club and national team pages, December 2026.
export const teamCoaches = {
  USA: 'Mauricio Pochettino', BRA: 'Carlo Ancelotti', JPN: 'Hajime Moriyasu',
  FRA: 'Didier Deschamps', ENG: 'Thomas Tuchel', MEX: 'Javier Aguirre',
  NGA: 'Éric Chelle', ESP: 'Luis de la Fuente',
  USW: 'Emma Hayes', BRW: 'Arthur Elias', JPW: 'Michihisa Kano',
  FRW: 'Laurent Bonadei', ENW: 'Sarina Wiegman', ESW: 'Sonia Bermúdez',
  CAW: 'Casey Stoney', DEW: 'Christian Wück',
  ARG: 'Lionel Scaloni', PRT: 'Roberto Martínez', MAR: 'Walid Regragui',
  BEL: 'Rudi Garcia', NED: 'Ronald Koeman', COL: 'Néstor Lorenzo',
  GER: 'Julian Nagelsmann', SUI: 'Murat Yakin', ITA: 'Gennaro Gattuso',
  CRO: 'Zlatko Dalić', SEN: 'Pape Thiaw', NOR: 'Ståle Solbakken',
  URU: 'Marcelo Bielsa', NLW: 'Arjan Veurink', SEW: 'Tony Gustavsson',
  DKW: 'Jakob Michelsen', KPW: 'Pak Song-jin', NOW: 'Gemma Grainger',
  ITW: 'Andrea Soncin', AUW: 'Joe Montemurro', ISW: 'Þorsteinn Halldórsson',
  IRW: 'Carla Ward', BEW: 'Lenie Onzia', CNW: 'Chang Weiwei', KRW: 'Shin Sang-woo',
  MCI: 'Enzo Maresca', RMA: 'José Mourinho', BAR: 'Hansi Flick',
  PSG: 'Luis Enrique', ARS: 'Mikel Arteta', BAY: 'Vincent Kompany',
  INT: 'Cristian Chivu', LIV: 'Andoni Iraola', BVB: 'Niko Kovač',
  LEV: 'Carles Martínez Novell', ATM: 'Diego Simeone', AVL: 'Unai Emery',
  ROM: 'Gian Piero Gasperini', POR: 'Francesco Farioli', BEN: 'Marco Silva',
  SCP: 'Paulo Fonseca', JUV: 'Luciano Spalletti', BET: 'Manuel Pellegrini',
  TOT: 'Roberto De Zerbi', FIO: 'Paolo Vanoli',
  ...leagueClubCoaches,
  ...restOfWorldCoaches,
  ...secondDivisionCoaches,
  ...worldCupCoaches,
};
