---
author: Hoang
pubDatetime: 2026-3-17T9:30:52.737Z
title: React Re-renders
tags:
  - docs
description: A brief explaination of State update, Nested Components, Re-renders
---

## Mounting, Unmounting, Re-rendering

Mounting - This is when React creates this component's instance for the first time, initializes its state, runs its hooks, and appends elements to the DOM.

Unmounting - This is when React detects that a component is not needed anymore. 

Re-rendering -   This is when React updates the component with the new data and triggers all the hooks that depend on that data.

The important thing to remember here is that React never goes "up" the
render tree when it re-renders components. If a state update originated
somewhere in the middle of the components tree, only components
"down" the tree will re-render.

## Moving State Down

State update is the initial source of all re-renders.
If a component's re-render is triggered, all nested components
inside that component will be re-rendered.

```js file="App.ts"
const App = () => {
 // our state is declared here
 const [isOpen, setIsOpen] = useState(false);
 return (
 <div className="layout">
 {/* state is used here */}
 <Button onClick={() => setIsOpen(true)}>
 Open dialog
 </Button>
 {/* state is used here */}
 {isOpen ? (
 <ModalDialog onClose={() => setIsOpen(false)} />
 ) : null}
 <VerySlowComponent />
 <BunchOfStuff />
 <OtherStuffAlsoComplicated />
 </div>
 );
};
```
We seperate the Button as a component

```js file="ButtonWithModalDialog.ts"
const ButtonWithModalDialog = () => {
 const [isOpen, setIsOpen] = useState(false);
 // render only Button and ModalDialog here
 return (
 <>
 <Button onClick={() => setIsOpen(true)}>
 Open dialog
 </Button>
 {isOpen ? (
 <ModalDialog onClose={() => setIsOpen(false)} />
 ) : null}
 </>
 );
};
```

```js file="AppNew.ts"
const App = () => {
 return (
 <div className="layout">
 {/* here it goes, component with the state inside */}
 <ButtonWithModalDialog />
 <VerySlowComponent />
 <BunchOfStuff />
 <OtherStuffAlsoComplicated />
 </div>
 );
};
```
The rest of the code, all those
very slow components, doesn't depend on it and therefore doesn't
actually need to re-render when this state changes. 

## The danger of custom hooks

State update in a hook will trigger the re-render of a component
that uses this hook, even if the state itself is not used.

In the case of hooks using other hooks, any state update within
that chain of hooks will trigger the re-render of a component that
uses the very first hook.