import { ModdedMoveData } from "../../../sim/dex-moves";

export const Moves: { [k: string]: ModdedMoveData; } = {

	metronome: {
		inherit: true,
		isNonstandard: "Future",
	},

	electricterrain: {
		inherit: true,
		condition: {
			inherit: true,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Flying' && defender.isGrounded() && !defender.isSemiInvulnerable()) {
					this.debug('move weakened by electric terrain');
					return this.chainModify(0.75);
				}
				if (move.type === 'Electric' && attacker.isGrounded() && !attacker.isSemiInvulnerable()) {
					this.debug('electric terrain boost');
					return this.chainModify(1.1);
				}
			},
			onResidual(target, source, effect) {
				if (target.types.includes('Electric') && target.isGrounded() && !target.isSemiInvulnerable()) target.addVolatile("charge");
			},
		},
		desc: "For 5 turns, the terrain becomes Electric Terrain. During the effect, the power of Electric-type attacks made by grounded Pokemon is multiplied by 1.3 and grounded Pokemon cannot fall asleep and ground Electric-type Pokemon get the effect of Charge at the end of every turn; Pokemon already asleep do not wake up. Grounded Pokemon cannot become affected by Yawn or fall asleep from its effect. Camouflage transforms the user into an Electric type, Nature Power becomes Thunderbolt, and Secret Power has a 30% chance to cause paralysis. Fails if the current terrain is Electric Terrain.",
		shortDesc: "5 turns. Grounded: +Electric power, Electric get charge.",
		pp: 5,
	},
	grassyterrain: {
		inherit: true,
		condition: {
			inherit: true,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Ground' && defender.isGrounded() && !defender.isSemiInvulnerable()) {
					this.debug('move weakened by grassy terrain');
					return this.chainModify(0.75);
				}
				if (move.type === 'Grass' && attacker.isGrounded()) {
					this.debug('grassy terrain boost');
					return this.chainModify(1.1);
				}
			},
			onResidual(pokemon) {
				if (pokemon.isGrounded() && !pokemon.isSemiInvulnerable()) {
					this.heal(pokemon.baseMaxhp / 20, pokemon, pokemon);
				} else {
					this.debug(`Pokemon semi-invuln or not grounded; Grassy Terrain skipped`);
				}
			},
		},
		pp: 5,
	},
	mistyterrain: {
		inherit: true,
		condition: {
			inherit: true,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Dragon' && defender.isGrounded() && !defender.isSemiInvulnerable()) {
					this.debug('move weakened by misty terrain');
					return this.chainModify(0.75);
				}
				if (move.type === 'Fairy' && attacker.isGrounded()) {
					this.debug('misty terrain boost');
					return this.chainModify(1.1);
				}
			},
		},
		pp: 5,
	},
	psychicterrain: {
		inherit: true,
		condition: {
			inherit: true,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Fighting' && defender.isGrounded() && !defender.isSemiInvulnerable()) {
					this.debug('move weakened by psychic terrain');
					return this.chainModify(0.75);
				}
				if (move.type === 'Psychic' && attacker.isGrounded()) {
					this.debug('psychic terrain boost');
					return this.chainModify(1.1);
				}
			},
		},
		pp: 5,
	},

	knockoff: {
		inherit: true,
		desc: "If the target is holding an item, this move's power is multiplied by 1.5.",
		shortDesc: "1.5x damage if foe holds an item.",
		basePower: 60,
		onBasePower(basePower, source, target, move) {
			const item = target.getItem();
			if (item.id) {
				return this.chainModify(1.5);
			}
		},
		onAfterHit(target, source) { return; },
		pp: 4,
	},
	spikes: {
		inherit: true,
		desc: "Sets up a hazard on the opposing side of the field, damaging each opposing Pokemon that switches in, unless it is a Flying-type Pokemon or has the Levitate Ability. Can be used up to three times before failing. Opponents lose 5% of their maximum HP with one layer, 10% of their maximum HP with two layers, and 15% of their maximum HP with three layers, all rounded down. Can be removed from the opposing side if any Pokemon uses Tidy Up, or if any opposing Pokemon uses Mortal Spin, Rapid Spin, or Defog successfully, or is hit by Defog.",
		condition: {
			// this is a side condition
			onSideStart(side) {
				this.add('-sidestart', side, 'Spikes');
				this.effectState.layers = 1;
			},
			onSideRestart(side) {
				if (this.effectState.layers >= 3) return false;
				this.add('-sidestart', side, 'Spikes');
				this.effectState.layers++;
			},
			onSwitchIn(pokemon) {
				if (!pokemon.isGrounded() || pokemon.hasItem('heavydutyboots')) return;
				const damageAmounts = [0, 1, 2, 3]; // 5%, 10%, 15%
				this.damage(damageAmounts[this.effectState.layers] * pokemon.maxhp / 20);
			},
		},
		pp: 4,
	},

	armthrust: {
		inherit: true,
		basePower: 25,
		pp: 3,
	},
	aquatail: {
		inherit: true,
		pp: 4,
	},
	belch: {
		inherit: true,
		flags: { protect: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failmimic: 1, failinstruct: 1, sound: 1 },
		onDisableMove(pokemon) {
			if (pokemon.hp < pokemon.maxhp / 2) pokemon.disableMove('belch');
		},
		desc: "Cannot be selected if the user is below 50% HP.",
		shortDesc: "Cannot be selected if the user is below 50% HP.",
		pp: 3,
	},
	boomburst: {
		inherit: true,
		pp: 5,
	},
	bugbite: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, bite: 1 },
		pp: 3,
	},
	charge: {
		inherit: true,
		condition: {
			inherit: true,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Electric') {
					this.debug('charge boost');
					return this.chainModify(1.35);
				}
			},
			onModifyMovePriority: 1,
			onModifyMove(move, pokemon, target) {
				if (move.type === 'Electric') move.recoil = [1, 2];
			},
		},
		desc: "Raises the user's Special Defense by 1 stage. The user's next Electric-type attack will have 1.35x power; the effect ends when the user is no longer active, or after the user attempts to use any Electric-type move besides Charge, even if it is not successful.",
		shortDesc: "+1 SpD, user's next Electric move 1.35x power.",
		pp: 4,
	},
	crushclaw: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		pp: 3,
	},
	coil: {
		inherit: true,
		boosts: {
			atk: 20,
			def: 20,
			accuracy: 20,
		},
		desc: "Raises the user's Attack, Defense, and accuracy by 20%.",
		shortDesc: "Raises user's Attack, Defense, accuracy by 20%.",
		pp: 4,
	},
	confuseray: {
		inherit: true,
		pp: 2,
	},
	direclaw: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		pp: 4,
	},
	dracometeor: {
		inherit: true,
		self: {
			volatileStatus: 'spadown',
		},
		desc: "Applies SpA Down on the user.",
		shortDesc: "Applies SpA Down on the user.",
		pp: 5,
	},
	dragonbreath: {
		inherit: true,
		basePower: 75,
		flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
		secondary: {
			chance: 70,
			status: 'brn',
		},
		target: "allAdjacent",
		shortDesc: "Hits adjacent. 70% chance to burn the target.",
		pp: 4,
	},
	dragonclaw: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		pp: 4,
	},
	dreameater: {
		inherit: true,
		desc: "The target is unaffected by this move unless it or the user is asleep. The user recovers 1/2 the HP lost by the target, rounded half up. If Big Root is held by the user, the HP recovered is 1.3x normal, rounded half down.",
		shortDesc: "User gains 1/2 HP inflicted. Sleeping target/user.",
		sleepUsable: true,
		onTryImmunity(target, source) {
			return target.status === 'slp' || target.hasAbility('comatose') || source.status === 'slp' || source.hasAbility('comatose');
		},
		pp: 4,
	},
	drillpeck: {
		inherit: true,
		desc: "Has a 30% chance to bleed the target and a 30% chance for a critical hit.",
		shortDesc: "30% crit chance. 30% chance to bleed.",
		secondary: {
			chance: 30,
			status: 'bld',
		},
		critRatio: 30,
		flags: { contact: 1, protect: 1, mirror: 1, distance: 1, metronome: 1, slicing: 1 },
		pp: 4,
	},
	drillrun: {
		inherit: true,
		desc: "Has a 30% chance to apply Spe Down on the target and a 30% chance for a critical hit.",
		shortDesc: "30% crit chance. 30% chance to Spe Down.",
		secondary: {
			chance: 30,
			volatileStatus: 'spedown',
		},
		critRatio: 30,
		flags: { contact: 1, protect: 1, mirror: 1, distance: 1, metronome: 1, slicing: 1 },
		pp: 4,
	},
	electroball: {
		inherit: true,
		basePower: 80,
		category: "Physical",
		basePowerCallback(pokemon, target, move) { const bp = move.basePower; return bp; },
		ignoreImmunity: true,
		onTry(source, target) {
			if (!target.side.addSlotCondition(target, 'futuremove')) return false;
			Object.assign(target.side.slotConditions[target.position]['futuremove'], {
				move: 'electroball',
				source,
				moveData: {
					id: 'electroball',
					name: "Electro Ball",
					accuracy: 100,
					basePower: 80,
					category: "Physical",
					priority: 0,
					flags: { bullet: 1, allyanim: 1, metronome: 1, futuremove: 1 },
					ignoreImmunity: false,
					effectType: 'Move',
					type: 'Electric',
					secondary: {
						chance: 100,
						status: 'par',
					},
				},
			});
			//this.add('-start', source, 'move: Electro Ball', );
			return this.NOT_FAIL;
		},
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1, allyanim: 1, futuremove: 1 },
		desc: "Deals damage one turn after this move is used. At the end of that turn, the damage is calculated at that time and dealt to the Pokemon at the position the target had when the move was used. If the user is no longer active at the time, damage is calculated based on the user's natural Special Attack stat, types, and level, with no boosts from its held item or Ability. Fails if this move or Doom Desire is already in effect for the target's position. When the move hits it has a 100% chance to paralyze the target.",
		shortDesc: "Hits next turn and paralyzes target.",
		pp: 3,
	},
	fairywind: {
		inherit: true,
		basePower: 80,
		pp: 4,
	},
	falsesurrender: {
		inherit: true,
		priority: -3,
		flags: { protect: 1, failmefirst: 1, nosleeptalk: 1, noassist: 1, failcopycat: 1, failinstruct: 1, contact: 1 },
		priorityChargeCallback(pokemon) {
			pokemon.addVolatile('falsesurrender');
		},
		condition: {
			duration: 1,
			onStart(pokemon) {
				this.add('-singleturn', pokemon, 'move: False Surrender');
			},
			onHit(target, source, move) {
				source.addVolatile('torment', target);
			},
		},
		// FIXME: onMoveAborted(pokemon) {pokemon.removeVolatile('beakblast')},
		onAfterMove(pokemon) {
			pokemon.removeVolatile('falsesurrender');
		},
		desc: "Torments if user is hit before it moves.",
		shortDesc: "Torments if user is hit before it moves.",
		pp: 4,
	},
	fireblast: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		pp: 5,
	},
	firstimpression: {
		inherit: true,
		onTry(source) {
			if (source.activeTurns > 1) {
				this.hint("First Impression only works on your first turn out.");
				return false;
			}
		},
	},
	flamethrower: {
		inherit: true,
		pp: 4,
	},
	flashcannon: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		pp: 4,
	},
	focusenergy: {
		inherit: true,
		condition: {
			inherit: true,
			onModifyCritRatio(critRatio) {
				return critRatio + 50;
			},
		},
		desc: "Raises the user's chance for a critical hit by 50%. Fails if the user already has the effect. Baton Pass can be used to transfer this effect to an ally.",
		shortDesc: "Raises the user's critical hit ratio by 50%.",
	},
	focuspunch: {
		inherit: true,
		beforeMoveCallback(pokemon) {
			if (pokemon.volatiles['focuspunch']?.lostFocus) {
				this.add('cant', pokemon, 'Focus Punch', 'Focus Punch');
				return true;
			}
		},
		condition: {
			duration: 1,
			onStart(pokemon) {
				this.add('-singleturn', pokemon, 'move: Focus Punch');
			},
			onHit(pokemon, source, move) {
				if (move.category !== 'Status') {
					if (this.field.isTerrain('fightingterrain') && source.isGrounded()) return;
					this.effectState.lostFocus = true;
				}
			},
			onTryAddVolatile(status, pokemon) {
				if (status.id === 'flinch') return null;
			},
		},
		desc: "The user loses its focus and does nothing if it is hit by a damaging attack this turn before it can execute the move. The user does not lose focus if grounded in Fighting Terrain.",
		shortDesc: "Fail if user hit. Fighting Terrain: no focus loss.",
	},
	glare: {
		inherit: true,
		status: 'ptr',
		desc: "Petrifies the target.",
		shortDesc: "Petrifies the target.",
		pp: 4,
	},

	healblock: {
		inherit: true,
		condition: {
			inherit: true,
			durationCallback(target, source, effect) {
				if (effect?.name !== "Heal Block") {
					return 2;
				}
				if (source?.hasAbility('persistent')) {
					this.add('-activate', source, 'ability: Persistent', '[move] Heal Block');
					return 7;
				}
				return 5;
			},
			onRestart(target, source, effect) {
				if (effect?.name !== 'Heal Block') return;

				this.add('-fail', target, 'move: Heal Block'); // Succeeds to suppress downstream messages
				if (!source.moveThisTurnResult) {
					source.moveThisTurnResult = false;
				}
			},
		},
	},
	laserfocus: {
		inherit: true,
		condition: {
			duration: 1,
			onStart(pokemon, source, effect) {
				if (effect && (['costar', 'imposter', 'psychup', 'transform'].includes(effect.id))) {
					this.add('-start', pokemon, 'move: Laser Focus', '[silent]');
				} else {
					this.add('-start', pokemon, 'move: Laser Focus');
				}
			},
			onRestart(pokemon) {
				this.effectState.duration = 2;
				this.add('-start', pokemon, 'move: Laser Focus');
			},
			onModifyCritRatio(critRatio) {
				return 5;
			},
			onEnd(pokemon) {
				this.add('-end', pokemon, 'move: Laser Focus', '[silent]');
			},
		},
		desc: "Until the end of the turn, the user's attacks will be critical hits.",
		shortDesc: "Until the end of the turn, user's moves crit.",
	},
	leechlife: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, heal: 1, metronome: 1, bite: 1 },
		pp: 4,
	},
	lowkick: {
		inherit: true,
		accuracy: 90,
		basePower: 50,
		basePowerCallback: undefined, // no inherit
		secondary: {
			chance: 30,
			volatileStatus: 'flinch',
		},
		desc: "Has a 30% chance to make the target flinch.",
		shortDesc: "30% chance to make the target flinch.",
		pp: 2,
	},
	meditate: {
		inherit: true,
		onHit(target, source, move) {
			if (!this.heal(Math.floor((target.maxhp - target.hp) / 6))) {
				return this.NOT_FAIL;
			}
		},
		boosts: {
			atk: 15,
		},
		pp: 2,
		desc: "Heals 1/6th of the user's missing HP and raises the user's Attack by 15%.",
		shortDesc: "Heals 1/6th missing HP, +15% Atk.",
	},
	metalclaw: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		secondary: {
			chance: 30,
			self: {
				boosts: {
					atk: 15,
				},
			},
		},
		desc: "Has a 30% chance to raise the user's Attack by 15%.",
		shortDesc: "30% chance to raise the user's Attack by 15%.",
		pp: 2,
	},
	mistyexplosion: {
		inherit: true,
		secondary: {
			chance: 100,
			status: 'rad',
		},
		desc: "If the current terrain is Misty Terrain and the user is grounded, this move's power is multiplied by 1.5. The user faints after using this move, even if this move fails for having no target. This move is prevented from executing if any active Pokemon has the Damp Ability. Has a 100% chance to irradiate the targets.",
		shortDesc: "User faints. Misty Terrain: 1.5x power. 100% rad.",
		pp: 1,
	},
	moonblast: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		pp: 5,
	},
	multiattack: {
		inherit: true,
		pp: 3,
		onModifyType(move, pokemon) {
			const types = pokemon.getTypes();
			let type = types[types.length - 1];
			move.type = type;
		},
		shortDesc: "Matches the user's last type.",
	},
	nightslash: {
		inherit: true,
		desc: "Has a 30% chance to bleed the target and a higher chance for a critical hit.",
		shortDesc: "High critical hit ratio. 30% chance to bleed.",
		secondary: {
			chance: 30,
			status: 'bld',
		},
		pp: 4,
	},
	octazooka: {
		inherit: true,
		desc: "Has a 30% chance to wet the target.",
		shortDesc: "30% chance to wet.",
		basePower: 90,
		accuracy: 95,
		secondary: {
			chance: 30,
			status: 'wet',
		},
		pp: 4,
	},
	ominouswind: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
		pp: 3,
	},
	poisonjab: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, punch: 1 },
	},
	powdersnow: {
		inherit: true,
		basePower: 75,
		flags: { protect: 1, mirror: 1, metronome: 1, powder: 1 },
		secondary: {
			chance: 30,
			status: 'frz',
		},
		desc: "Has a 30% chance to freeze the target.",
		shortDesc: "30% chance to freeze the foe(s).",
		pp: 5,
	},
	protect: {
		inherit: true,
		flags: { noassist: 1, failcopycat: 1, cantusetwice: 1 },
		stallingMove: false,
		volatileStatus: undefined,
		onPrepareHit(pokemon) { },
		onHit(pokemon) {
			pokemon.m.buildmonsShield = Math.min((pokemon.m.buildmonsShield || 0) + 50, pokemon.maxhp);
		},
		condition: undefined,
		shortDesc: "Grants 50 shield. Can't use on consecutive turns.",
		pp: 4,
	},
	psybeam: {
		inherit: true,
		secondary: {
			chance: 20,
			volatileStatus: 'confusion',
		},
		desc: "Has a 20% chance to confuse the target.",
		shortDesc: "20% chance to confuse the target.",
		pp: 2,
	},
	razorwind: {
		inherit: true,
		type: "Steel",
		onTryMove(attacker, defender, move) { },
		secondary: {
			chance: 30,
			status: 'bld',
		},
		flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
		desc: "Has a 30% chance to bleed the target and a higher chance for a critical hit.",
		shortDesc: "High critical hit ratio. 30% chance to bleed.",
		pp: 4,
	},
	rest: {
		inherit: true,
		onHit(target, source, move) {
			const result = target.setStatus('slp', source, move);
			if (!result) return result;
			target.statusState.time = target.hasItem('comfypillow') ? 5 : 3;
			target.statusState.startTime = target.hasItem('comfypillow') ? 5 : 3;
			this.heal(target.maxhp); // Aesthetic only as the healing happens after you fall asleep in-game
		},
		pp: 3,
	},
	rockclimb: {
		inherit: true,
		self: {
			volatileStatus: 'magnetrise',
		},
		type: "Rock",
		desc: "Has a 20% chance to confuse the target. The becomes ungrounded if the move hits.",
		shortDesc: "20% chance to confuse target. Ungrounds user.",
		pp: 4,
	},
	rockwrecker: {
		inherit: true,
		self: {
			onHit(source) {
				source.addVolatile('mustrecharge');
				source.addVolatile('taunt');
			},
		},
		desc: "If this move is successful, applies Recharge and Taunt on user.",
		shortDesc: "Applies Recharge and Taunt on user.",
	},
	silverwind: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
		pp: 3,
	},
	scaleshot: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		selfBoost: {},
		desc: "Hits two to five times. Has a 35% chance to hit two or three times and a 15% chance to hit four or five times. If one of the hits breaks the target's substitute, it will take damage for the remaining hits. If the user has the Skill Link Ability, this move will always hit five times. If the user is holding Loaded Dice, this move will hit 4-5 times.",
		shortDesc: "Hits 2-5 times in one turn.",
		pp: 4,
	},
	shadowclaw: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		pp: 4,
	},
	slash: {
		inherit: true,
		desc: "Has a 30% chance to bleed the target and a higher chance for a critical hit.",
		shortDesc: "High critical hit ratio. 30% chance to bleed.",
		secondary: {
			chance: 30,
			status: 'bld',
		},
		pp: 4,
	},
	smartstrike: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		pp: 3,
	},
	snaptrap: {
		inherit: true,
		basePower: 65,
		flags: { contact: 1, protect: 1, mirror: 1, bite: 1 },
		type: "Steel",
	},
	snipeshot: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, distance: 1, bullet: 1 },
		critRatio: 50,
		target: "any",
		type: "Steel",
		desc: "50% chance for a critical hit. This move cannot be redirected to a different target by any effect.",
		shortDesc: "50% critical hit ratio. Cannot be redirected.",
	},
	snore: {
		inherit: true,
		basePower: 95,
		pp: 3,
	},
	spikecannon: {
		inherit: true,
		type: "Steel",
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		pp: 3,
	},
	spotlight: {
		inherit: true,
		condition: {
			inherit: true,
			onAnyAccuracy(accuracy, target, source, move) {
				if (target.volatiles['spotlight']) {
					return true;
				}
				return accuracy;
			},
		},
		pp: 3,
	},
	stoneedge: {
		inherit: true,
		flags: { protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		pp: 5,
	},
	stormthrow: {
		inherit: true,
		basePower: 40,
		critModifier: 2,
		desc: "This move is always a critical hit unless the target is under the effect of Lucky Chant or has the Battle Armor or Shell Armor Abilities. Critical hits dealt by this move have a 2x multiplier.",
		shortDesc: "Always results in a crit. Deals 2x damage on a crit.",
		pp: 4,
	},
	strangesteam: {
		inherit: true,
		flags: { protect: 1, mirror: 1, distance: 1 },
		secondary: {
			chance: 20,
			status: 'rad',
		},
		onTryHit(target, source, move) {
			if (source.isAlly(target)) {
				move.basePower = 0;
				move.infiltrates = true;
			}
		},
		onTryMove(source, target, move) {
			if (source.isAlly(target) && source.volatiles['healblock']) {
				this.attrLastMove('[still]');
				this.add('cant', source, 'move: Heal Block', move);
				return false;
			}
		},
		onHit(target, source, move) {
			if (source.isAlly(target)) {
				if (!this.heal(Math.floor(target.baseMaxhp * 0.5))) {
					return this.NOT_FAIL;
				}
			}
		},
		target: "any",
		desc: "Has a 20% chance to irradiate the target. If the target is an ally, this move restores 1/2 of its maximum HP, rounded down, instead of dealing damage.",
		shortDesc: "20% chance to irradiate target. Heal allies.",
		pp: 4,
	},
	substitute: {
		inherit: true,
		condition: {
			onStart(target, source, effect) {
				if (effect?.id === 'shedtail') {
					this.add('-start', target, 'Substitute', '[from] move: Shed Tail');
				} else {
					this.add('-start', target, 'Substitute');
				}
				this.effectState.hp = Math.floor(target.maxhp / 4);
				if (target.volatiles['partiallytrapped']) {
					this.add('-end', target, target.volatiles['partiallytrapped'].sourceEffect, '[partiallytrapped]', '[silent]');
					delete target.volatiles['partiallytrapped'];
				}
			},
			onTryPrimaryHitPriority: -1,
			onTryPrimaryHit(target, source, move) {
				if (target === source || move.flags['bypasssub'] || move.infiltrates) {
					return;
				}
				let damage = this.actions.getDamage(source, target, move);
				if (!damage && damage !== 0) {
					this.add('-fail', source);
					this.attrLastMove('[still]');
					return null;
				}
				if (damage > target.volatiles['substitute'].hp) {
					damage = target.volatiles['substitute'].hp as number;
				}
				target.volatiles['substitute'].hp -= damage;
				source.lastDamage = damage;
				if (target.volatiles['substitute'].hp <= 0) {
					if (move.ohko) this.add('-ohko');
					target.removeVolatile('substitute');
				}
				if (damage) {
					this.actions.applyRecoilDamage(damage, move, source);
				}
				if (move.drain) {
					this.heal(Math.ceil(damage * move.drain[0] / move.drain[1]), source, target, 'drain');
				}
				this.singleEvent('AfterSubDamage', move, null, target, source, move, damage);
				this.runEvent('AfterSubDamage', target, source, move, damage);
				return this.HIT_SUBSTITUTE;
			},
			onAnyModifyDamage(damage, source, target, move) {
				if (target !== source) {
					if (!move.infiltrates) {
						this.debug('Substitute weaken');
						return this.chainModify(0.5);
					}
				}
			},
			onEnd(target) {
				if (target.hasAbility('emotionalsupport')) this.runEvent('Faint', target);
				this.add('-end', target, 'Substitute');
			},
		},
		desc: "The user takes 1/4 of its maximum HP, rounded down, and puts it into a substitute to take its place in battle. The substitute is removed once enough damage is inflicted on it, if the user switches out or faints, or if any Pokemon uses Tidy Up. Baton Pass can be used to transfer the substitute to an ally, and the substitute will keep its remaining HP. Until the substitute is broken, it receives damage from all attacks made by other Pokemon and shields the user from status effects and stat stage changes caused by other Pokemon. Sound-based moves and Pokemon with the Infiltrator Ability ignore substitutes. The user still takes normal damage from weather and status effects while behind its substitute. If the substitute breaks during a multi-hit attack, the user will take damage from any remaining hits. If a substitute is created while the user is trapped by a binding move, the binding effect ends immediately. Fails if the user does not have enough HP remaining to create a substitute without fainting, or if it already has a substitute. While behind Substitute, the user takes 1/2 damage from attacks, except for moves that ignore substitutes.",
		pp: 4,
	},
	swordsdance: {
		inherit: true,
		boosts: {
			atk: 50,
		},
		desc: "Raises the user's Attack by 50%.",
		shortDesc: "Raises the user's Attack by 50%.",
		pp: 4,
	},
	tailwind: {
		inherit: true,
		condition: {
			inherit: true,
			durationCallback(target, source, effect) {
				if (source?.hasAbility('persistent')) {
					this.add('-activate', source, 'ability: Persistent', '[move] Tailwind');
					return 6;
				}
				if (source?.hasAbility('regulation')) {
					this.add('-activate', source, 'ability: Regulation', '[move] Tailwind');
					return 3;
				}
				return 4;
			},
		},
		pp: 4,
	},
	taunt: {
		inherit: true,
		condition: {
			inherit: true,
			duration: 2,
		},
	},
	tidyup: {
		inherit: true,
		onHit(pokemon) {
			let success = false;
			for (const active of this.getAllActive()) {
				if (active.removeVolatile('substitute')) success = true;
			}
			const removeAll = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'gmaxsteelsurge'];
			const sides = [pokemon.side, ...pokemon.side.foeSidesWithConditions()];
			for (const side of sides) {
				for (const sideCondition of removeAll) {
					if (side.removeSideCondition(sideCondition)) {
						this.add('-sideend', side, this.dex.conditions.get(sideCondition).name);
						success = true;
					}
				}
			}
			if (success) this.add('-activate', pokemon, 'move: Tidy Up');
			return !!this.boost({ atk: 20, spe: 20 }, pokemon, pokemon, null, false, true) || success;
		},
		desc: "Raises the user's Attack and Speed by 20%. Removes substitutes from all active Pokemon and ends the effects of Spikes, Stealth Rock, Sticky Web, and Toxic Spikes for both sides.",
		shortDesc: "User +20% Atk, Spe. Clears all substitutes/hazards.",
		pp: 5,
	},
	tripleaxel: {
		inherit: true,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, dance: 1 },
		pp: 5,
	},
	withdraw: {
		inherit: true,
		pp: 3,
		flags: { snatch: 1, heal: 1, metronome: 1 },
		onHit(pokemon) {
			const success = !!this.heal(50);
			if (!success) {
				this.add('-fail', pokemon, 'heal');
				return this.NOT_FAIL;
			}
			return success;
		},
		boosts: undefined,
		shortDesc: "Heals the user by 50 HP.",
	},
	xscissor: {
		inherit: true,
		desc: "Has a 30% chance to bleed the target and a higher chance for a critical hit.",
		shortDesc: "High critical hit ratio. 30% chance to bleed.",
		secondary: {
			chance: 30,
			status: 'bld',
		},
		pp: 4,
	},

	asteroidbelt: {
		accuracy: 90,
		basePower: 25,
		category: "Special",
		name: "Asteroid Belt",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		multihit: [2, 5],
		secondary: {
			chance: 10,
			status: 'brn',
		},
		target: "normal",
		type: "Rock",
		desc: "Hits two to five times, with each hit having a 10% chance to burn the target. Has a 35% chance to hit two or three times and a 15% chance to hit four or five times. If one of the hits breaks the target's substitute, it will take damage for the remaining hits. If the user has the Skill Link Ability, this move will always hit five times. If the user is holding Loaded Dice, this move will hit 4-5 times.",
		shortDesc: "Hits 2-5 times in one turn. 10% chance to burn.",
	},
	chaosbolt: {
		accuracy: 100,
		basePower: 25,
		category: "Special",
		name: "Chaos Bolt",
		pp: 1,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		onTry(source, target, move) {
			if (!source.volatiles['burst']) {
				source.addVolatile('burst', source, move);
				return this.NOT_FAIL;
			}
		},
		target: "normal",
		type: "Dark",
		desc: "First use of the turn charges this move. After charge can be used. Charge effect is lost if another move is used or after the turn ends.",
		shortDesc: "First use of the turn charges. After charge can be used.",
	},
	chistrike: {
		accuracy: 100,
		basePower: 80,
		category: "Special",
		name: "Chi Strike",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		secondary: {
			chance: 30,
			status: 'par',
		},
		target: "allAdjacent",
		type: "Fighting",
		desc: "Has a 30% chance to paralyze the target.",
		shortDesc: "30% chance to paralyze adjacent Pokemon.",
	},
	chromaclaw: {
		basePower: 70,
		accuracy: 100,
		category: "Physical",
		name: "Chroma Claw",
		pp: 3,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, slicing: 1 },
		critRatio: 30,
		onModifyType(move, source, target) {
			const types = ['Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
			move.type = this.sample(types);
		},
		target: "normal",
		type: "Normal",
		shortDesc: "Random type. 30% crit ratio.",
	},
	counterattack: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Counterattack",
		pp: 5,
		priority: 1,
		flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
		volatileStatus: 'counterattack',
		condition: {
			duration: 1,
			onStart(target) {
				this.add('-singleturn', target, 'Counterattack');
			},
			onHit(pokemon, source, move) {
				this.damage(pokemon.lastDamage, source);
			},
		},
		target: "self",
		type: "Fighting",
		shortDesc: "Returns direct damage taken until end of turn.",
	},
	dartthrow: {
		accuracy: 90,
		basePower: 25,
		category: "Physical",
		name: "Dart Throw",
		pp: 3,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1, slicing: 1 },
		multihit: [2, 5],
		target: "normal",
		type: "Flying",
		desc: "Hits two to five times. Has a 35% chance to hit two or three times and a 15% chance to hit four or five times. If one of the hits breaks the target's substitute, it will take damage for the remaining hits. If the user has the Skill Link Ability, this move will always hit five times. If the user is holding Loaded Dice, this move will hit 4-5 times.",
		shortDesc: "Hits 2-5 times in one turn.",
	},
	fightingterrain: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Fighting Terrain",
		pp: 5,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'fightingterrain',
		condition: {
			effectType: 'Terrain',
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) {
					return 8;
				}
				return 5;
			},
			onCriticalHit(pokemon, source, move) {
				if (move.type === "Fighting") return true;
				return false;
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Psychic' && defender.isGrounded() && !defender.isSemiInvulnerable()) {
					this.debug('move weakened by fighting terrain');
					return this.chainModify(0.75);
				}
				if (move.type === 'Fighting' && attacker.isGrounded()) {
					this.debug('fighting terrain boost');
					return this.chainModify(1.1);
				}
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') {
					this.add('-fieldstart', 'move: Fighting Terrain', '[from] ability: ' + effect.name, `[of] ${source}`);
				} else {
					this.add('-fieldstart', 'move: Fighting Terrain');
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() {
				this.add('-fieldend', 'move: Fighting Terrain');
			},
		},
		target: "all",
		type: "Fighting",
		shortDesc: "5 turns. Grounded: +Fighting power, only Fighting moves can crit.",
	},
	fulmination: {
		accuracy: 100,
		basePower: 80,
		onHit(target, source, move) {
			if (source.volatiles['charge']) {
				for (const enemies of target.adjacentAllies()) {
					this.damage(target.lastDamage / 2, enemies, source, move);
				}
			}
		},
		category: "Physical",
		name: "Fulmination",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		target: "normal",
		type: "Electric",
		shortDesc: "If user has charge chains for 50% dmg.",
	},
	gravityrush: {
		accuracy: 100,
		basePower: 80,
		category: "Physical",
		name: "Gravity Rush",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
		volatileStatus: 'telekinesis',
		target: "normal",
		type: "Psychic",
		shortDesc: "Ungrounds the target.",
	},
	heatsink: {
		accuracy: 100,
		basePower: 75,
		onModifyMove(move, source, target) {
			if (target?.status === 'brn') {
				move.drain = [1, 1];
			}
		},
		category: "Special",
		name: "Heat Sink",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, heal: 1 },
		drain: [1, 2],
		target: "normal",
		type: "Fire",
		shortDesc: "50% drain. 100% drain if target is Burned.",
	},
	iceterrain: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Ice Terrain",
		pp: 5,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'iceterrain',
		condition: {
			effectType: 'Terrain',
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) {
					return 8;
				}
				return 5;
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Psychic' && defender.isGrounded() && !defender.isSemiInvulnerable()) {
					this.debug('move weakened by ice terrain');
					return this.chainModify(0.75);
				}
				if (move.type === 'Ice' && attacker.isGrounded()) {
					this.debug('ice terrain boost');
					return this.chainModify(1.1);
				}
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') {
					this.add('-fieldstart', 'move: Ice Terrain', '[from] ability: ' + effect.name, `[of] ${source}`);
				} else {
					this.add('-fieldstart', 'move: Ice Terrain');
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() {
				this.add('-fieldend', 'move: Ice Terrain');
			},
		},
		target: "all",
		type: "Ice",
		shortDesc: "5 turns. Grounded: +Ice power.",
	},
	icywhip: {
		accuracy: 90,
		basePower: 100,
		category: "Physical",
		name: "Icy Whip",
		pp: 4,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onHit(target, source, move) {
			target.damage(target.baseMaxhp / 15, source, move);
		},
		target: "normal",
		type: "Ice",
		shortDesc: "Deals an additional 7.5% damage.",
	},
	morningstar: {
		accuracy: 100,
		basePower: 90,
		category: "Physical",
		name: "Morning Star",
		pp: 2,
		priority: 2,
		flags: { bullet: 1, contact: 1, protect: 1, mirror: 1, metronome: 1 },
		onTry(source) {
			if (source.activeTurns > 1) {
				this.hint("Morning Star only works on your first turn out.");
				return false;
			}
		},
		target: "normal",
		type: "Rock",
		desc: "Fails unless it is the user's first turn on the field.",
		shortDesc: "Nearly always goes first. First turn out only.",
	},
	nightfall: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Nightfall",
		pp: 5,
		priority: 0,
		flags: { metronome: 1 },
		weather: 'Night',
		target: "all",
		type: "Dark",
		desc: "For 5 turns, the weather becomes Rain Dance. The damage of Water-type attacks is multiplied by 1.5 and the damage of Fire-type attacks is multiplied by 0.5 during the effect. Lasts for 8 turns if the user is holding Damp Rock. Fails if the current weather is Rain Dance.",
		shortDesc: "For 5 turns, night powers Dark moves.",
	},
	piledriver: {
		accuracy: 95,
		basePower: 90,
		category: "Physical",
		name: "Piledriver",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, nonsky: 1, metronome: 1, contact: 1 },
		volatileStatus: 'smackdown',
		target: "normal",
		type: "Fighting",
		desc: "This move can hit a target using Bounce, Fly, or Sky Drop, or is under the effect of Sky Drop. If this move hits a target under the effect of Bounce, Fly, Magnet Rise, or Telekinesis, the effect ends. If the target is a Flying type that has not used Roost this turn or a Pokemon with the Levitate Ability, it loses its immunity to Ground-type attacks and the Arena Trap Ability as long as it remains active. During the effect, Magnet Rise fails for the target and Telekinesis fails against the target.",
		shortDesc: "Removes the target's Ground immunity.",
	},
	quicksand: {
		accuracy: 100,
		basePower: 40,
		category: "Special",
		name: "Quicksand",
		pp: 2,
		priority: 1,
		flags: { protect: 1, mirror: 1, metronome: 1 },
		target: "normal",
		type: "Ground",
		desc: "No additional effect.",
		shortDesc: "Usually goes first.",
	},
	radiowave: {
		accuracy: 90,
		basePower: 0,
		category: "Status",
		name: "Radio Wave",
		pp: 4,
		priority: 0,
		flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1, sound: 1 },
		status: 'rad',
		target: "normal",
		type: "Bug",
		shortDesc: "Irradiates the target.",
	},
	signalflare: {
		accuracy: true,
		basePower: 70,
		category: "Special",
		name: "Signal Flare",
		pp: 3,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
		onHit(target, source, move) {
			target.addVolatile('spotlight');
		},
		tracksTarget: true,
		target: "normal",
		type: "Fire",
		shortDesc: "Applies Spotlight on target. Can't redirect.",
	},
	siphon: {
		accuracy: 100,
		basePower: 75,
		category: "Special",
		name: "Siphon",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, heal: 1, metronome: 1 },
		drain: [1, 2],
		target: "normal",
		type: "Water",
		desc: "The user recovers 1/2 the HP lost by the target, rounded half up. If Big Root is held by the user, the HP recovered is 1.3× normal, rounded half down.",
		shortDesc: "User recovers 50% of the damage dealt.",
	},
	soulchomp: {
		accuracy: 100,
		basePower: 80,
		category: "Physical",
		overrideDefensiveStat: 'spd',
		name: "Soul Chomp",
		pp: 4,
		priority: 0,
		flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, bite: 1 },
		target: "normal",
		type: "Ghost",
		desc: "Deals damage to the target based on its Special Defense instead of Defense.",
		shortDesc: "Damages target based on Sp. Def, not Defense.",
	},
	steelterrain: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Steel Terrain",
		pp: 5,
		priority: 0,
		flags: { nonsky: 1, metronome: 1 },
		terrain: 'steelterrain',
		condition: {
			effectType: 'Terrain',
			duration: 5,
			durationCallback(source, effect) {
				if (source?.hasItem('terrainextender')) {
					return 8;
				}
				return 5;
			},
			onBasePowerPriority: 6,
			onBasePower(basePower, attacker, defender, move) {
				if (move.type === 'Fairy' && defender.isGrounded() && !defender.isSemiInvulnerable()) {
					this.debug('move weakened by steel terrain');
					this.chainModify(0.75);
				}
				if (move.type === 'Steel' && attacker.isGrounded()) {
					this.debug('steel terrain boost');
					this.chainModify(1.1);
				}
				const basePowerAfterMultiplier = this.modify(basePower, this.event.modifier);
				this.debug(`Base Power: ${basePowerAfterMultiplier}`);
				if (basePowerAfterMultiplier <= 60) {
					this.debug('Steel terrain boost');
					this.chainModify(1.25);
				}
			},
			onFieldStart(field, source, effect) {
				if (effect?.effectType === 'Ability') {
					this.add('-fieldstart', 'move: Steel Terrain', '[from] ability: ' + effect.name, `[of] ${source}`);
				} else {
					this.add('-fieldstart', 'move: Steel Terrain');
				}
			},
			onFieldResidualOrder: 27,
			onFieldResidualSubOrder: 7,
			onFieldEnd() {
				this.add('-fieldend', 'move: Steel Terrain');
			},
		},
		target: "all",
		type: "Steel",
		shortDesc: "5 turns. Grounded: +Steel power, 1.25x power on <= 60BP.",
	},
	stingerlance: {
		accuracy: 100,
		basePower: 75,
		category: "Physical",
		name: "Stinger Lance",
		pp: 3,
		flags: { contact: 1, protect: 1, mirror: 1, distance: 1, metronome: 1, slicing: 1 },
		onEffectiveness(typeMod, target, type, move) {
			return typeMod + this.dex.getEffectiveness(move.type, type);
		},
		priority: 0,
		target: "any",
		type: "Bug",
		shortDesc: "Doubled type effectiveness.",
	},
	turret: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Turret",
		pp: 5,
		priority: 0,
		flags: { snatch: 1, nonsky: 1, metronome: 1 },
		/*volatileStatus: 'turret',
		onTryHit(source) {
			if (source.volatiles['turret']) {
				this.add('-fail', source, 'move: Turret');
				return this.NOT_FAIL;
			}
			if (source.hp <= source.maxhp / 2 || source.maxhp === 1) { // Shedinja clause
				this.add('-fail', source, 'move: Turret', '[weak]');
				return this.NOT_FAIL;
			}
		},
		onHit(target) {
			this.directDamage(target.maxhp / 2);
		},
		condition: {
			onStart(target, source, effect) {
				this.add('-start', target, 'Turret');
				this.effectState.hp = Math.floor(target.maxhp / 2);
				if (target.volatiles['partiallytrapped']) {
					this.add('-end', target, target.volatiles['partiallytrapped'].sourceEffect, '[partiallytrapped]', '[silent]');
					delete target.volatiles['partiallytrapped'];
				}
			},
			onTryPrimaryHitPriority: -1,
			onTryPrimaryHit(target, source, move) {
				if (target === source || move.flags['bypasssub'] || move.infiltrates) {
					return;
				}
				target.types = ['Steel'];
				let damage = this.actions.getDamage(source, target, move);
				if (!damage && damage !== 0) {
					this.add('-fail', source);
					this.attrLastMove('[still]');
					return null;
				}
				if (damage > target.volatiles['turret'].hp) {
					damage = target.volatiles['turret'].hp as number;
				}
				target.volatiles['turret'].hp -= damage;
				source.lastDamage = damage;
				if (target.volatiles['turret'].hp <= 0) {
					if (move.ohko) this.add('-ohko');
					target.removeVolatile('turret');
				} else {
					this.add('-activate', target, 'move: Turret', '[damage]');
				}
				if (move.recoil || move.id === 'chloroblast') {
					this.damage(this.actions.calcRecoilDamage(damage, move, source), source, target, 'recoil');
				}
				if (move.drain) {
					this.heal(Math.ceil(damage * move.drain[0] / move.drain[1]), source, target, 'drain');
				}
				this.singleEvent('AfterSubDamage', move, null, target, source, move, damage);
				this.runEvent('AfterSubDamage', target, source, move, damage);
				return this.HIT_SUBSTITUTE;
			},
			onResidualOrder: 5,
			onResidual() {
				const source = this.effectState.source;
				if (!source || source.fainted) return;

				const move = this.dex.getActiveMove('flashcannon');
				move.target = 'randomNormal';

				this.actions.useMove(move, source);
			},
			onUpdate(pokemon) {
				pokemon.types = pokemon.baseSpecies.types;
			},
			onTryHeal() {
				return false;
			},
			onEnd(target) {
				this.add('-end', target, 'Turret');
				target.types = target.baseSpecies.types;
			},
		},*/
		target: "self",
		type: "Steel",
		desc: "The user takes 1/2 of its maximum HP, rounded down, and puts it into a turret to take its place in battle. The turret is removed once enough damage is inflicted on it, if the user switches out or faints, or if any Pokemon uses Tidy Up. Baton Pass can be used to transfer the turret to an ally, and the turret will keep its remaining HP. Until the turret is broken, it receives damage from all attacks made by other Pokemon and shields the user from status effects and stat stage changes caused by other Pokemon. Sound-based moves and Pokemon with the Infiltrator Ability ignore turrets. The user still takes normal damage from weather and status effects while behind its turret. If the turret breaks during a multi-hit attack, the user will take damage from any remaining hits. If a turret is created while the user is trapped by a binding move, the binding effect ends immediately. Fails if the user does not have enough HP remaining to create a turret without fainting, or if it already has a turret. Turrets have Steel-type effectiveness and use Flash Cannon on a random adjacent foe at the end of every turn they are active. While behind a Turret the user cannot heal by any means. The turret has Steel STAB even if the user does not.",
		shortDesc: "User takes 1/2 its max HP to put in a turret.",
	},
	wetslap: {
		accuracy: 100,
		basePower: 70,
		category: "Physical",
		name: "Wet Slap",
		pp: 3,
		priority: 0,
		flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 },
		secondary: {
			chance: 30,
			status: 'wet',
		},
		target: "normal",
		type: "Water",
		desc: "Has a 30% chance to wet the target.",
		shortDesc: "30% chance to wet the target.",
	},

	// functional moves
	evade: {
		accuracy: true,
		basePower: 0,
		category: "Status",
		name: "Evade",
		pp: 5,
		priority: 0,
		flags: { noassist: 1, failcopycat: 1 },
		volatileStatus: 'evade',
		onDisableMove(pokemon) {
			if (pokemon.lastMove?.id === 'evade') pokemon.disableMove('evade');
		},
		condition: {
			duration: 1,
			noCopy: true, // doesn't get copied by Baton Pass
			onStart(pokemon) {
				this.add('-singleturn', pokemon, 'move: Evade');
			},
			onInvulnerability(target, source, move) {
				if (typeof move.accuracy !== 'number') return;
				return false; 
			},
		},
		target: "self",
		type: "Ghost",
		desc: "User dodges all moves this turn. Cannot be selected the turn after it's used.",
		shortDesc: "Dodges moves this turn. Can't use consecutively.",
	},
};