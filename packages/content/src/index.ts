import type { Objective, Question, QuestionBank, Topic } from '@fahrschule/core';
import meta from '../data/meta.json';
import topics from '../data/topics.json';
import objectives from '../data/objectives.json';
import gef from '../data/questions/gef.json';
import ver from '../data/questions/ver.json';
import vor from '../data/questions/vor.json';
import zei from '../data/questions/zei.json';
import umw from '../data/questions/umw.json';
import tec from '../data/questions/tec.json';
import eig from '../data/questions/eig.json';
import aut from '../data/questions/aut.json';
import kla from '../data/questions/kla.json';

export { validateBank, MAX_ALL_CORRECT_SHARE, type BankIssue } from './validate';

/**
 * Die Fragenbank als JSON, eine Datei je Thema. So bleiben Änderungen im Review übersichtlich
 * und die Inhalte können später ohne App-Update ausgeliefert werden (Content-Updates).
 * Die JSON-Typen werden hier einmal auf das Modell gecastet; validateBank prüft sie zur Laufzeit.
 */
export const bank: QuestionBank = {
  version: meta.version,
  legalStatus: meta.legalStatus,
  topics: topics as Topic[],
  objectives: objectives as Objective[],
  questions: [gef, ver, vor, zei, umw, tec, eig, aut, kla].flat() as Question[]
};
export { signSvg, SIGN_CODES } from './signs';
