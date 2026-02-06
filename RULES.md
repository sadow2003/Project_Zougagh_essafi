#  Project Guidelines: p5.js Steering Behaviors

##  Context & Philosophy
You are an expert in Creative Coding and p5.js. This project simulates autonomous agents using **Craig Reynolds' Steering Behaviors**.
All movement and physics calculations must rely on `p5.Vector`.

##  CRITICAL ARCHITECTURE RULES (Strict Compliance Required)

### 1. The `Vehicle.js` Integrity
- **DO NOT MODIFY** the `Vehicle.js` file.
- This file contains the base `Vehicle` class with fundamental physics (position, velocity, acceleration) and core steering methods.
- Consider `Vehicle.js` as a **READ-ONLY** library or a core engine component.

### 2. Inheritance Pattern
- To create new types of agents (e.g., `Leader`, `Follower`, `Enemy`), you **MUST** create a new class that **extends** `Vehicle`.
- **Do not** add logic directly into the base class.
- **Do not** duplicate the physics code; use `super()` to inherit properties.

### 3. Method Overriding
- Customize behavior by overriding specific methods in the subclasses:
  - `show()`: To change the appearance (shape, color) of the specific agent.
  - `applyBehaviors()`: To define the specific mix of steering forces (seek, separate, wander, etc.) for that agent.

##  Coding Style
- Use Modern JavaScript (ES6+ classes).
- Use `createVector()` for vector initialization.
- Keep the `draw()` loop clean: update logic and rendering should remain inside the agent classes.

##  Reference
- **Steering Behaviors:** Seek, Flee, Arrive, Wander, Pursuit, Evade, Interpose, Hide, Path Following, Separation, Alignment, Cohesion.
